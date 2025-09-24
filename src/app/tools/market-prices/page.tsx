import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, TrendingUp, TrendingDown } from "lucide-react";

export default function MarketPricesPage() {
  const marketData = [
    { crop: "Wheat", price: 2150, trend: "up", change: "+25", market: "Punjab Mandi" },
    { crop: "Rice (Basmati)", price: 3800, trend: "up", change: "+50", market: "Haryana Mandi" },
    { crop: "Cotton", price: 7500, trend: "down", change: "-120", market: "Gujarat Mandi" },
    { crop: "Maize", price: 1900, trend: "stable", change: "+5", market: "Punjab Mandi" },
    { crop: "Sugarcane", price: 350, trend: "stable", change: "0", market: "U.P. Mandi" },
    { crop: "Potato", price: 1500, trend: "up", change: "+75", market: "Local Market" },
    { crop: "Tomato", price: 2200, trend: "down", change: "-150", market: "Local Market" },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Market Price Tracker</CardTitle>
          <CardDescription>
            Up-to-date market prices for various crops to help you make informed decisions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input placeholder="Search for a crop..." className="pl-10" />
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Crop</TableHead>
                  <TableHead>Market</TableHead>
                  <TableHead className="text-right">Price (per Quintal)</TableHead>
                  <TableHead className="text-right">Trend</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {marketData.map((item) => (
                  <TableRow key={item.crop}>
                    <TableCell className="font-medium">{item.crop}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{item.market}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">₹{item.price.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {item.trend === "up" && (
                          <TrendingUp className="h-5 w-5 text-green-600" />
                        )}
                        {item.trend === "down" && (
                          <TrendingDown className="h-5 w-5 text-red-600" />
                        )}
                        <span
                          className={
                            item.trend === 'up'
                              ? 'text-green-600'
                              : item.trend === 'down'
                              ? 'text-red-600'
                              : 'text-muted-foreground'
                          }
                        >
                          {item.change}
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
