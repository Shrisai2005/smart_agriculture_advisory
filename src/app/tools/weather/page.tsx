"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sun, Cloud, CloudRain, CloudSun, Wind, Loader2, Clock } from "lucide-react";
import { getWeather } from "./actions";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

type WeatherData = {
  location: string;
  temp: number;
  condition: string;
  icon: "Sun" | "CloudSun" | "Cloud" | "CloudRain";
  wind: number;
  humidity: number;
  forecast: { time: string; temp: number; icon: "Sun" | "CloudSun" | "Cloud" | "CloudRain", condition: string }[];
  alert: { title: string; description: string } | null;
};

const iconMap = {
  Sun: Sun,
  Cloud: Cloud,
  CloudRain: CloudRain,
  CloudSun: CloudSun,
};

export default function WeatherPage() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchWeather() {
      try {
        setLoading(true);
        setError(null);
        // Defaulting to a location in Punjab, India. 
        // In a real app, you might get user's location.
        const data = await getWeather({ lat: 30.7333, lon: 76.7794 });
        if (data.error) {
          setError(data.error);
        } else {
          setWeather(data as WeatherData);
        }
      } catch (e) {
        setError("Failed to fetch weather data. Please ensure your API key is correct.");
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchWeather();
  }, []);

  const CurrentWeatherIcon = weather ? iconMap[weather.icon] : Sun;

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Localized Weather Alerts</CardTitle>
          <CardDescription>
            {loading ? "Fetching weather data..." : weather ? `Real-time weather updates for ${weather.location}.` : "Could not load weather data."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {loading && (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          )}
          {error && (
             <Card className="border-destructive/50 bg-destructive/10">
                <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                    <Wind className="w-6 h-6 text-destructive"/>
                    <CardTitle className="text-destructive">Error</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-destructive/90">{error}</p>
                </CardContent>
             </Card>
          )}
          {weather && !loading && !error && (
            <>
              {/* Current Weather */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 rounded-xl bg-muted p-8">
                <div className="flex items-center gap-4">
                  <CurrentWeatherIcon className="w-20 h-20 text-accent" />
                  <div>
                    <p className="text-6xl font-bold">{weather.temp}°C</p>
                    <p className="text-xl text-muted-foreground">{weather.condition}</p>
                  </div>
                </div>
                <div className="text-center md:text-right space-y-2">
                  <p>Humidity: {weather.humidity}%</p>
                  <p>Wind: {weather.wind} km/h</p>
                </div>
              </div>

              {/* Hourly Forecast */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Clock className="w-5 h-5" /> Hourly Forecast (Next 24 hours)</h3>
                <ScrollArea className="w-full whitespace-nowrap">
                    <div className="flex w-max space-x-4 pb-4">
                    {weather.forecast.map((item) => {
                        const ForecastIcon = iconMap[item.icon];
                        return (
                        <Card key={item.time} className="flex flex-col items-center p-4 w-32 shrink-0">
                            <p className="font-semibold text-lg">{item.time}</p>
                            <ForecastIcon className="w-10 h-10 my-2 text-primary" />
                            <p className="font-bold text-xl">{item.temp}°C</p>
                            <p className="text-sm text-muted-foreground">{item.condition}</p>
                        </Card>
                        )
                    })}
                    </div>
                    <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </div>

              {/* Alerts */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Active Alerts</h3>
                {weather.alert ? (
                  <Card className="border-yellow-500/50 bg-yellow-500/10">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                      <Wind className="w-6 h-6 text-yellow-600" />
                      <CardTitle className="text-yellow-800">{weather.alert.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-yellow-700">{weather.alert.description}</p>
                    </CardContent>
                  </Card>
                ) : (
                    <p className="text-muted-foreground">No active alerts for your location.</p>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
