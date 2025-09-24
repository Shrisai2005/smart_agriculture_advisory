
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

        // 3. Fetch forecast data using lat/lon
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        const forecastRes = await fetch(forecastUrl);
        if (!forecastRes.ok) {
             throw new Error(`Failed to fetch forecast data. Status: ${forecastRes.status}`);
        }
        const forecastData = await forecastRes.json();

        // Process hourly forecasts for the next 24 hours
        const now = new Date();
        const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        
        const hourlyForecasts = forecastData.list
            .filter((item: any) => new Date(item.dt * 1000) < next24Hours)
            .map((item: any) => ({
                time: format(new Date(item.dt * 1000), 'ha'), // Format time like '5PM'
                temp: Math.round(item.main.temp),
                icon: mapWeatherCodeToIcon(item.weather[0].id, item.sys.pod),
                condition: item.weather[0].main,
            }));

        // Process daily forecasts for the next 5 days
        const dailyForecastsMap = new Map();
        forecastData.list.forEach((item: any) => {
            const day = format(new Date(item.dt * 1000), 'yyyy-MM-dd');
            if (!dailyForecastsMap.has(day)) {
                dailyForecastsMap.set(day, {
                    day: format(new Date(item.dt * 1000), 'EEE'),
                    temp_max: -Infinity,
                    temp_min: Infinity,
                    codes: [],
                    conditions: new Set(),
                });
            }
            const dayData = dailyForecastsMap.get(day);
            dayData.temp_max = Math.max(dayData.temp_max, item.main.temp_max);
            dayData.temp_min = Math.min(dayData.temp_min, item.main.temp_min);
            dayData.codes.push(item.weather[0].id);
            dayData.conditions.add(item.weather[0].main);
        });

        const dailyForecasts = Array.from(dailyForecastsMap.values())
            .slice(1, 6) // Take next 5 days, skipping today
            .map(dayData => {
                 // Find the most frequent weather code for the day to determine the icon
                const mode = (arr: number[]) => arr.reduce((acc, curr) => (arr.filter(v => v === curr).length > acc.count ? { val: curr, count: arr.filter(v => v === curr).length } : acc), {val: 0, count: 0}).val;
                const representativeCode = mode(dayData.codes);
                
                return {
                    day: dayData.day,
                    temp_max: Math.round(dayData.temp_max),
                    temp_min: Math.round(dayData.temp_min),
                    icon: mapWeatherCodeToIcon(representativeCode, 'i'),
                    condition: Array.from(dayData.conditions).join(', '),
                };
            });
            
        // Alerts are not available in the v2.5 forecast endpoint, so we'll set it to null.
        const activeAlert = null;

        return {
            location: `${geocodeData[0].name}, ${geocodeData[0].country}`,
            temp: Math.round(currentData.main.temp),
            condition: currentData.weather[0].main,
            icon: mapWeatherCodeToIcon(currentData.weather[0].id, currentData.weather[0].icon.slice(-1)),
            wind: Math.round(currentData.wind.speed * 3.6), // m/s to km/h
            humidity: currentData.main.humidity,
            forecast: hourlyForecasts,
            dailyForecast: dailyForecasts,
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
