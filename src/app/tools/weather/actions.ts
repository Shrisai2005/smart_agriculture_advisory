
'use server';

import { format } from 'date-fns';

type WeatherInput = {
    location: string;
};

// A simplified mapping, you might want to expand this based on the full list of codes
const mapWeatherCodeToIcon = (code: number, pod: 'd' | 'n' | 'i' = 'd'): "Sun" | "CloudSun" | "Cloud" | "CloudRain" => {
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

        // 2. Fetch weather data using lat/lon for current, hourly, daily and alerts
        const weatherUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&exclude=minutely&appid=${apiKey}&units=metric`;
        
        const weatherRes = await fetch(weatherUrl);

        if (!weatherRes.ok) {
             console.error('Weather API response not OK', { status: weatherRes.status });
             
             if (weatherRes.status === 401) {
                return { error: "Authentication failed. Please check your OpenWeatherMap API key and that your plan supports the requested endpoints." };
             }
            throw new Error(`Failed to fetch weather data. Status: ${weatherRes.status}`);
        }
        
        const weatherData = await weatherRes.json();
        
        const currentData = weatherData.current;
        const hourlyForecasts = weatherData.hourly
            .slice(1, 25) // Next 24 hours
            .map((item: any) => ({
                time: format(new Date(item.dt * 1000), 'ha'), // Format time like '5PM'
                temp: Math.round(item.temp),
                icon: mapWeatherCodeToIcon(item.weather[0].id, 'd'), // always day for hourly
                condition: item.weather[0].main,
            }));
            
        const dailyForecasts = weatherData.daily
            .slice(1, 6) // Next 5 days
            .map((item: any) => ({
                day: format(new Date(item.dt * 1000), 'EEE'), // Format date like 'Mon'
                temp_max: Math.round(item.temp.max),
                temp_min: Math.round(item.temp.min),
                icon: mapWeatherCodeToIcon(item.weather[0].id, 'i'), // 'i' for icon, no day/night distinction needed
                condition: item.weather[0].main,
            }));

        // Get the alert if it exists
        const activeAlert = weatherData.alerts && weatherData.alerts.length > 0 
            ? { title: weatherData.alerts[0].event, description: weatherData.alerts[0].description }
            : null;

        return {
            location: `${geocodeData[0].name}, ${geocodeData[0].country}`,
            temp: Math.round(currentData.temp),
            condition: currentData.weather[0].main,
            icon: mapWeatherCodeToIcon(currentData.weather[0].id, currentData.weather[0].icon.slice(-1)),
            wind: Math.round(currentData.wind_speed * 3.6), // m/s to km/h
            humidity: currentData.humidity,
            forecast: hourlyForecasts,
            dailyForecast: dailyForecasts,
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
