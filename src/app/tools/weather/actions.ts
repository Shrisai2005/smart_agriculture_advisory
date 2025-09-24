
'use server';

import { format, formatISO, startOfDay } from 'date-fns';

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
        const geocodeUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(input.location)}&limit=1&appid=${apiKey}`;
        const geocodeRes = await fetch(geocodeUrl);
        if (!geocodeRes.ok) {
            throw new Error("Failed to find location. Please check the spelling and try again.");
        }
        const geocodeData = await geocodeRes.json();
        if (!geocodeData || geocodeData.length === 0) {
            return { error: `Could not find location: "${input.location}". Please try a different name.` };
        }
        const { lat, lon } = geocodeData[0];

        // 2. Fetch current weather data using lat/lon
        const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        const currentRes = await fetch(currentUrl);
        if (!currentRes.ok) {
            if (currentRes.status === 401) {
                return { error: "Authentication failed. Please check your OpenWeatherMap API key and that your plan supports the requested endpoints." };
            }
            throw new Error(`Failed to fetch current weather data. Status: ${currentRes.status}`);
        }
        const currentData = await currentRes.json();

        // 3. Fetch forecast data using lat/lon (5 days, 3-hour steps)
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        const forecastRes = await fetch(forecastUrl);
        if (!forecastRes.ok) {
             throw new Error(`Failed to fetch forecast data. Status: ${forecastRes.status}`);
        }
        const forecastData = await forecastRes.json();

        // Process hourly forecasts and group by day
        const hourlyForecastsByDay = new Map<string, any[]>();

        forecastData.list.forEach((item: any) => {
            const date = new Date(item.dt * 1000);
            const dayKey = format(date, "EEEE, MMMM d"); // e.g., "Monday, July 22"
            
            if (!hourlyForecastsByDay.has(dayKey)) {
                hourlyForecastsByDay.set(dayKey, []);
            }

            hourlyForecastsByDay.get(dayKey)!.push({
                time: format(date, 'ha'), // Format time like '5PM'
                temp: Math.round(item.main.temp),
                icon: mapWeatherCodeToIcon(item.weather[0].id, item.sys.pod),
                condition: item.weather[0].main,
            });
        });
        
        const forecast = Array.from(hourlyForecastsByDay.entries()).map(([day, items]) => ({
            day,
            items
        }));
            
        // Alerts are not available in the v2.5 forecast endpoint, so we'll set it to null.
        const activeAlert = null;

        return {
            location: `${geocodeData[0].name}, ${geocodeData[0].country}`,
            temp: Math.round(currentData.main.temp),
            condition: currentData.weather[0].main,
            icon: mapWeatherCodeToIcon(currentData.weather[0].id, currentData.weather[0].icon.slice(-1)),
            wind: Math.round(currentData.wind.speed * 3.6), // m/s to km/h
            humidity: currentData.main.humidity,
            forecast: forecast,
            alert: activeAlert,
        };

    } catch (error) {
        console.error("Error fetching weather data:", error);
        if (error instanceof Error) {
             if(error.message.includes("401")) {
                 return { error: "Authentication failed. Please check your OpenWeatherMap API key and that your plan supports the requested endpoints." };
             }
            return { error: error.message };
        }
        return { error: "An unknown error occurred while retrieving weather information." };
    }
}
