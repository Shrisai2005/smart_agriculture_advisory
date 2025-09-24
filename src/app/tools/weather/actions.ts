
'use server';

import { format } from 'date-fns';

type WeatherInput = {
    location: string;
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

    try {
        // 1. Geocode location name to lat/lon
        const geocodeUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${input.location}&limit=1&appid=${apiKey}`;
        const geocodeRes = await fetch(geocodeUrl);
        if (!geocodeRes.ok) {
            throw new Error("Failed to find location. Please check the spelling and try again.");
        }
        const geocodeData = await geocodeRes.json();
        if (!geocodeData || geocodeData.length === 0) {
            return { error: `Could not find location: "${input.location}". Please try a different name.` };
        }
        const { lat, lon } = geocodeData[0];

        // 2. Fetch weather data using lat/lon
        const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        const alertsUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&exclude=current,minutely,hourly,daily&appid=${apiKey}`;

        const [currentRes, forecastRes, alertsRes] = await Promise.all([
            fetch(currentWeatherUrl),
            fetch(forecastUrl),
            fetch(alertsUrl),
        ]);

        if (!currentRes.ok || !forecastRes.ok) {
             console.error('Weather API response not OK', { current: currentRes.status, forecast: forecastRes.status });
             
             if (currentRes.status === 401 || forecastRes.status === 401) {
                return { error: "Authentication failed. Please check your OpenWeatherMap API key and that your plan supports the requested endpoints." };
             }
            throw new Error(`Failed to fetch weather data. Statuses: Current=${currentRes.status}, Forecast=${forecastRes.status}`);
        }
        
        // Alerts API can sometimes return 404 if there are no alerts, which is fine.
        if (!alertsRes.ok && alertsRes.status !== 404) {
            console.error('Alerts API response not OK', { alerts: alertsRes.status});
            // We can choose to fail gracefully here and just not show alerts
        }

        const currentData = await currentRes.json();
        const forecastData = await forecastRes.json();
        const alertsData = alertsRes.ok ? await alertsRes.json() : { alerts: [] };
        
        const hourlyForecasts = forecastData.list
            .slice(0, 8) // Next 24 hours (8 * 3-hour intervals)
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
