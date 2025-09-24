'use server';

import { format } from 'date-fns';

type WeatherInput = {
    lat: number;
    lon: number;
};

const mapWeatherCodeToIcon = (code: number, pod: 'd' | 'n'): "Sun" | "CloudSun" | "Cloud" | "CloudRain" => {
    if (code >= 200 && code < 300) return "CloudRain"; // Thunderstorm
    if (code >= 300 && code < 400) return "CloudRain"; // Drizzle
    if (code >= 500 && code < 600) return "CloudRain"; // Rain
    if (code >= 600 && code < 700) return "CloudRain"; // Snow - showing as rain
    if (code >= 700 && code < 800) return "Cloud";     // Atmosphere (mist, smoke, etc.)
    if (code === 800) return pod === 'd' ? "Sun" : "Cloud"; // Clear
    if (code === 801) return pod === 'd' ? "CloudSun" : "Cloud"; // few clouds
    if (code > 801) return "Cloud"; // scattered, broken, overcast clouds
    return "Sun";
};


export async function getWeather(input: WeatherInput) {
    const apiKey = process.env.OPENWEATHERMAP_API_KEY;
    if (!apiKey || apiKey === "YOUR_API_KEY") {
        return { error: "OpenWeatherMap API key is not configured. Please set it in your .env file." };
    }

    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${input.lat}&lon=${input.lon}&appid=${apiKey}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${input.lat}&lon=${input.lon}&appid=${apiKey}&units=metric`;
    const alertsUrl = `https://api.openweathermap.org/data/2.5/onecall?lat=${input.lat}&lon=${input.lon}&exclude=current,minutely,hourly,daily&appid=${apiKey}`;

    try {
        const [currentRes, forecastRes, alertsRes] = await Promise.all([
            fetch(currentWeatherUrl),
            fetch(forecastUrl),
            fetch(alertsUrl),
        ]);

        if (!currentRes.ok || !forecastRes.ok || !alertsRes.ok) {
            console.error('Weather API response not OK', { current: currentRes.status, forecast: forecastRes.status, alerts: alertsRes.status });
            throw new Error('Failed to fetch weather data from one or more endpoints.');
        }

        const currentData = await currentRes.json();
        const forecastData = await forecastRes.json();
        const alertsData = await alertsRes.json();
        
        // Process forecast data to get one entry per day
        const dailyForecasts = forecastData.list
            .filter((item: any) => item.dt_txt.includes("12:00:00")) // Get forecast for noon
            .slice(0, 5)
            .map((item: any) => ({
                day: format(new Date(item.dt_txt), 'EEE'),
                temp: Math.round(item.main.temp),
                icon: mapWeatherCodeToIcon(item.weather[0].id, item.sys.pod),
            }));

        // Get the alert if it exists
        const activeAlert = alertsData.alerts && alertsData.alerts.length > 0 
            ? { title: alertsData.alerts[0].event, description: alertsData.alerts[0].description }
            : null;

        return {
            location: `${currentData.name}, ${currentData.sys.country}`,
            temp: Math.round(currentData.main.temp),
            condition: currentData.weather[0].main,
            icon: mapWeatherCodeToIcon(currentData.weather[0].id, currentData.sys.pod),
            wind: Math.round(currentData.wind.speed * 3.6), // m/s to km/h
            humidity: currentData.main.humidity,
            forecast: dailyForecasts,
            alert: activeAlert,
        };

    } catch (error) {
        console.error("Error fetching weather data:", error);
        throw new Error("Could not retrieve weather information.");
    }
}
