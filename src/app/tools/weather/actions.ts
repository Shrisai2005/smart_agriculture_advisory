'use server';

import { format } from 'date-fns';

type WeatherInput = {
    lat: number;
    lon: number;
};

// A simplified mapping, you might want to expand this based on the full list of codes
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
        console.log("OpenWeatherMap API key is not configured.");
        return { error: "OpenWeatherMap API key is not configured. Please set it in your .env file." };
    }

    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${input.lat}&lon=${input.lon}&appid=${apiKey}&units=metric`;
    const forecastUrl = `https://pro.openweathermap.org/data/2.5/forecast/hourly?lat=${input.lat}&lon=${input.lon}&appid=${apiKey}&units=metric`;
    const alertsUrl = `https://api.openweathermap.org/data/2.5/onecall?lat=${input.lat}&lon=${input.lon}&exclude=current,minutely,hourly,daily&appid=${apiKey}`;

    try {
        const [currentRes, forecastRes, alertsRes] = await Promise.all([
            fetch(currentWeatherUrl),
            fetch(forecastUrl),
            fetch(alertsUrl),
        ]);

        if (!currentRes.ok || !forecastRes.ok || !alertsRes.ok) {
             console.error('Weather API response not OK', { current: currentRes.status, forecast: forecastRes.status, alerts: alertsRes.status });
             // A non-pro account will fail on the forecast URL, let's provide a specific message.
             if (forecastRes.status === 401) {
                return { error: "Failed to fetch hourly forecast. This feature requires a 'One Call by Call' subscription from OpenWeatherMap. Please check your API key and plan." };
             }
             if (currentRes.status === 401 || alertsRes.status === 401) {
                return { error: "Authentication failed. Please check your OpenWeatherMap API key." };
             }
            throw new Error(`Failed to fetch weather data. Statuses: Current=${currentRes.status}, Forecast=${forecastRes.status}, Alerts=${alertsRes.status}`);
        }

        const currentData = await currentRes.json();
        const forecastData = await forecastRes.json();
        const alertsData = await alertsRes.json();
        
        const hourlyForecasts = forecastData.list
            .slice(0, 24) // Next 24 hours
            .map((item: any) => ({
                time: format(new Date(item.dt * 1000), 'ha'), // Format time like '5PM'
                temp: Math.round(item.main.temp),
                icon: mapWeatherCodeToIcon(item.weather[0].id, item.weather[0].icon.slice(-1)),
                condition: item.weather[0].main,
            }));

        // Get the alert if it exists
        const activeAlert = alertsData.alerts && alertsData.alerts.length > 0 
            ? { title: alertsData.alerts[0].event, description: alertsData.alerts[0].description }
            : null;

        return {
            location: `${currentData.name}, ${currentData.sys.country}`,
            temp: Math.round(currentData.main.temp),
            condition: currentData.weather[0].main,
            icon: mapWeatherCodeToIcon(currentData.weather[0].id, currentData.weather[0].icon.slice(-1)),
            wind: Math.round(currentData.wind.speed * 3.6), // m/s to km/h
            humidity: currentData.main.humidity,
            forecast: hourlyForecasts,
            alert: activeAlert,
        };

    } catch (error) {
        console.error("Error fetching weather data:", error);
        if (error instanceof Error) {
            return { error: error.message };
        }
        return { error: "An unknown error occurred while retrieving weather information." };
    }
}
