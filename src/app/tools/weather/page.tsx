
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sun, Cloud, CloudRain, CloudSun, Wind, Loader2, Clock, AlertTriangle, Search, CalendarDays, Thermometer, Droplets } from "lucide-react";
import { getWeather } from "./actions";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useLanguage } from "@/context/language-context";
import { getTranslation } from "@/lib/i18n";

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
  const { language } = useLanguage();
  const t = getTranslation(language);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [location, setLocation] = useState("Chandigarh, India");
  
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

  useEffect(() => {
    fetchWeather(location);
  }, []);
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if(location.trim()){
        fetchWeather(location);
    }
  }

  const CurrentWeatherIcon = weather ? iconMap[weather.icon] : Sun;

  return (
    <div className="w-full">
      <Card className="overflow-hidden">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle>{t.weatherTitle}</CardTitle>
          <CardDescription>
            {t.weatherDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-4 sm:p-6">
            <form onSubmit={handleSearch} className="flex w-full items-center space-x-2">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={t.weatherLocationPlaceholder} 
                className="pl-10" 
                disabled={loading}
                />
            </div>
            <Button type="submit" disabled={loading || !location.trim()}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-4 w-4"/>}
                 <span className="hidden sm:inline ml-2">{t.search}</span>
            </Button>
            </form>

            {loading && (
                <div className="flex flex-col items-center justify-center h-96 text-muted-foreground">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4">Fetching weather data...</p>
                </div>
            )}
            {error && (
                 <div className="flex flex-col items-center justify-center h-96">
                    <Alert variant="destructive" className="w-full max-w-md">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                </div>
            )}
            
            {!weather && !loading && !error && (
                <div className="flex flex-col items-center justify-center h-96 text-center text-muted-foreground">
                    <CloudSun className="h-16 w-16" />
                    <p className="mt-4 font-semibold">Search for a location to see the weather.</p>
                </div>
            )}

            {weather && !loading && !error && (
                <div className="space-y-8">
                <CardDescription className="text-center text-lg font-medium text-foreground">
                    {t.weatherFor.replace("{location}", weather.location)}
                </CardDescription>
                {/* Current Weather */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-8 rounded-xl bg-muted/50 p-6">
                    <div className="flex items-center gap-6">
                    <CurrentWeatherIcon className="w-24 h-24 text-accent" />
                    <div>
                        <p className="text-6xl font-bold">{weather.temp}°C</p>
                        <p className="text-xl text-muted-foreground capitalize">{weather.condition}</p>
                    </div>
                    </div>
                    <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-center md:text-right">
                        <div className="flex items-center gap-2">
                           <Droplets className="w-5 h-5 text-primary" /> <span>{weather.humidity}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Wind className="w-5 h-5 text-primary" /> <span>{weather.wind} km/h</span>
                        </div>
                    </div>
                </div>

                {/* 5-Day Hourly Forecast */}
                <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><CalendarDays className="w-5 h-5" /> {t.forecastTitle}</h3>
                    <div className="space-y-6">
                        {weather.forecast.map((daily) => (
                        <div key={daily.day}>
                            <h4 className="font-bold text-md mb-2 sticky top-0 bg-background/80 backdrop-blur-sm py-2">{daily.day}</h4>
                            <ScrollArea className="w-full whitespace-nowrap">
                                <div className="flex w-max space-x-4 pb-4">
                                {daily.items.map((item) => {
                                    const ForecastIcon = iconMap[item.icon];
                                    const isRain = item.icon === 'CloudRain';
                                    return (
                                    <Card key={item.time} className={`flex flex-col items-center p-4 w-32 shrink-0 transition-colors ${isRain ? 'bg-blue-500/10 border-blue-500/50' : 'bg-card'}`}>
                                        <p className="font-semibold text-lg">{item.time}</p>
                                        <ForecastIcon className={`w-10 h-10 my-2 ${isRain ? 'text-blue-500' : 'text-primary'}`} />
                                        <p className="font-bold text-xl">{item.temp}°C</p>
                                        <p className="text-sm text-muted-foreground capitalize">{item.condition}</p>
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
                {weather.alert && (
                  <div>
                      <h3 className="text-lg font-semibold mb-4">{t.alertsTitle}</h3>
                      <Card className="border-yellow-500/50 bg-yellow-500/10">
                          <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                          <AlertTriangle className="w-6 h-6 text-yellow-600" />
                          <CardTitle className="text-yellow-800">{weather.alert.title}</CardTitle>
                          </CardHeader>
                          <CardContent>
                          <p className="text-yellow-700">{weather.alert.description}</p>
                          </CardContent>
                      </Card>
                  </div>
                )}
                </div>
            )}
            </CardContent>
      </Card>
    </div>
  );
}
