
"use client";

import { useState } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sun, Cloud, CloudRain, CloudSun, Wind, Loader2, Clock, AlertTriangle, Search, CalendarDays, Thermometer } from "lucide-react";
import { getWeather } from "./actions";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PlaceHolderImages } from "@/lib/placeholder-images";

type WeatherData = {
  location: string;
  temp: number;
  condition: string;
  icon: "Sun" | "CloudSun" | "Cloud" | "CloudRain";
  wind: number;
  humidity: number;
  forecast: {
    day: string;
    items: {
      time: string;
      temp: number;
      icon: "Sun" | "CloudSun" | "Cloud" | "CloudRain";
      condition: string;
    }[];
  }[];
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [location, setLocation] = useState("Chandigarh, India");
  const weatherBgImage = PlaceHolderImages.find((img) => img.id === 'weather-background');

  async function fetchWeather(searchLocation: string) {
    try {
      setLoading(true);
      setError(null);
      setWeather(null);
      
      const data = await getWeather({ location: searchLocation });

      if (data.error) {
        setError(data.error);
      } else {
        setWeather(data as WeatherData);
      }
    } catch (e) {
      setError("Failed to fetch weather data. An unexpected error occurred.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if(location.trim()){
        fetchWeather(location);
    }
  }

  const CurrentWeatherIcon = weather ? iconMap[weather.icon] : Sun;

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="relative overflow-hidden">
        {weatherBgImage && (
            <Image
                src={weatherBgImage.imageUrl}
                alt={weatherBgImage.description}
                fill
                className="object-cover"
                data-ai-hint={weatherBgImage.imageHint}
            />
        )}
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative">
            <CardHeader className="text-white">
            <CardTitle>Localized Weather Alerts</CardTitle>
            <CardDescription className="text-gray-200">
                Stay one step ahead with real-time weather alerts tailored for your neighborhood! Get precise updates on rain, storms, and heatwaves right when you need them to protect your crops.
            </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
                <form onSubmit={handleSearch} className="flex w-full items-center space-x-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Where are you located? Let's keep you weather-ready!" 
                    className="pl-10" 
                    disabled={loading}
                    />
                </div>
                <Button type="submit" disabled={loading || !location.trim()}>
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Search"}
                </Button>
                </form>

            {loading && (
                <div className="flex items-center justify-center h-64">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                </div>
            )}
            {error && (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            
            {!weather && !loading && !error && (
                <div className="flex flex-col items-center justify-center h-64 text-center text-white">
                    <CloudSun className="h-16 w-16" />
                    <p className="mt-4 font-semibold">Search for a location to see the weather.</p>
                </div>
            )}

            {weather && !loading && !error && (
                <div className="bg-background/80 backdrop-blur-sm rounded-lg p-6 space-y-8">
                <CardDescription className="text-center text-lg font-medium text-foreground">
                    {`Weather for ${weather.location}`}
                </CardDescription>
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

                {/* 5-Day Hourly Forecast */}
                <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><CalendarDays className="w-5 h-5" /> 5-Day Hourly Forecast</h3>
                    <div className="space-y-6">
                        {weather.forecast.map((daily) => (
                        <div key={daily.day}>
                            <h4 className="font-bold text-md mb-2 sticky top-0 bg-background py-2">{daily.day}</h4>
                            <ScrollArea className="w-full whitespace-nowrap">
                                <div className="flex w-max space-x-4 pb-4">
                                {daily.items.map((item) => {
                                    const ForecastIcon = iconMap[item.icon];
                                    const isRain = item.icon === 'CloudRain';
                                    return (
                                    <Card key={item.time} className={`flex flex-col items-center p-4 w-32 shrink-0 ${isRain ? 'bg-blue-500/10 border-blue-500/50' : ''}`}>
                                        <p className="font-semibold text-lg">{item.time}</p>
                                        <ForecastIcon className={`w-10 h-10 my-2 ${isRain ? 'text-blue-500' : 'text-primary'}`} />
                                        <p className="font-bold text-xl">{item.temp}°C</p>
                                        <p className="text-sm text-muted-foreground">{item.condition}</p>
                                    </Card>
                                    )
                                })}
                                </div>
                                <ScrollBar orientation="horizontal" />
                            </ScrollArea>
                        </div>
                        ))}
                    </div>
                </div>

                {/* Alerts */}
                <div>
                    <h3 className="text-lg font-semibold mb-4">Active Alerts</h3>
                    {weather.alert ? (
                    <Card className="border-yellow-500/50 bg-yellow-500/10">
                        <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <AlertTriangle className="w-6 h-6 text-yellow-600" />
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
                </div>
            )}
            </CardContent>
        </div>
      </Card>
    </div>
  );
}
