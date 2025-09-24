
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sun, Cloud, CloudRain, CloudSun, Wind, Loader2, Clock, AlertTriangle, Search, CalendarDays, Thermometer } from "lucide-react";
import { getWeather } from "./actions";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type WeatherData = {
  location: string;
  temp: number;
  condition: string;
  icon: "Sun" | "CloudSun" | "Cloud" | "CloudRain";
  wind: number;
  humidity: number;
  forecast: { time: string; temp: number; icon: "Sun" | "CloudSun" | "Cloud" | "CloudRain", condition: string }[];
  dailyForecast: { day: string; temp_max: number; temp_min: number, icon: "Sun" | "CloudSun" | "Cloud" | "CloudRain", condition: string }[];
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
      <Card>
        <CardHeader>
          <CardTitle>Localized Weather Alerts</CardTitle>
          <CardDescription>
            Enter a location to get real-time weather updates and forecasts.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
            <form onSubmit={handleSearch} className="flex w-full items-center space-x-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Search by city, e.g., 'London' or 'Tokyo'" 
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
            <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
                <CloudSun className="h-16 w-16" />
                <p className="mt-4">Search for a location to see the weather.</p>
            </div>
          )}

          {weather && !loading && !error && (
            <>
            <CardDescription className="text-center text-lg font-medium">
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

              {/* 5-Day Forecast */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><CalendarDays className="w-5 h-5" /> 5-Day Forecast</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {weather.dailyForecast.map((item) => {
                        const ForecastIcon = iconMap[item.icon];
                        const isRain = item.icon === 'CloudRain';
                        return (
                        <Card key={item.day} className={`flex flex-col items-center p-4 text-center ${isRain ? 'bg-blue-500/10 border-blue-500/50' : ''}`}>
                            <p className="font-bold text-lg">{item.day}</p>
                            <ForecastIcon className={`w-12 h-12 my-3 ${isRain ? 'text-blue-500' : 'text-primary'}`} />
                            <p className="text-sm text-muted-foreground mb-2">{item.condition}</p>
                            <div className="flex items-center gap-2 font-medium">
                                <Thermometer className="w-4 h-4 text-red-500" />
                                <span>{item.temp_max}°</span>
                                <Thermometer className="w-4 h-4 text-blue-500" />
                                <span>{item.temp_min}°</span>
                            </div>
                        </Card>
                        )
                    })}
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
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
