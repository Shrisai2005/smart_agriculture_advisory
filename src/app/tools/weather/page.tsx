import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sun, Cloud, CloudRain, CloudSun, Wind } from "lucide-react";

export default function WeatherPage() {
  const currentWeather = {
    location: "Punjab, India",
    temp: 32,
    condition: "Sunny",
    icon: Sun,
    wind: 10,
    humidity: 45,
  };

  const forecast = [
    { day: "Tue", temp: 34, icon: Sun },
    { day: "Wed", temp: 33, icon: CloudSun },
    { day: "Thu", temp: 30, icon: CloudRain },
    { day: "Fri", temp: 32, icon: CloudSun },
    { day: "Sat", temp: 35, icon: Sun },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Localized Weather Alerts</CardTitle>
          <CardDescription>
            Real-time weather updates for {currentWeather.location}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Current Weather */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 rounded-xl bg-muted p-8">
            <div className="flex items-center gap-4">
              <currentWeather.icon className="w-20 h-20 text-accent" />
              <div>
                <p className="text-6xl font-bold">{currentWeather.temp}°C</p>
                <p className="text-xl text-muted-foreground">{currentWeather.condition}</p>
              </div>
            </div>
            <div className="text-center md:text-right space-y-2">
              <p>Humidity: {currentWeather.humidity}%</p>
              <p>Wind: {currentWeather.wind} km/h</p>
            </div>
          </div>

          {/* 5-Day Forecast */}
          <div>
            <h3 className="text-lg font-semibold mb-4">5-Day Forecast</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {forecast.map((item) => (
                <Card key={item.day} className="flex flex-col items-center p-4">
                  <p className="font-semibold text-lg">{item.day}</p>
                  <item.icon className="w-12 h-12 my-2 text-primary" />
                  <p className="font-bold text-xl">{item.temp}°C</p>
                </Card>
              ))}
            </div>
          </div>
          
           {/* Alerts */}
          <div>
             <h3 className="text-lg font-semibold mb-4">Active Alerts</h3>
             <Card className="border-yellow-500/50 bg-yellow-500/10">
                <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                    <Wind className="w-6 h-6 text-yellow-600"/>
                    <CardTitle className="text-yellow-800">High Wind Warning</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-yellow-700">Strong winds expected this afternoon. Secure loose objects and take necessary precautions for tall crops.</p>
                </CardContent>
             </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
