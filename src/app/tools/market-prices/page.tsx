
"use client";

import { useState } from "react";
import {
  getMarketPriceAnalysis,
  GetMarketPriceAnalysisOutput,
} from "@/ai/flows/get-market-price-analysis";
import { format, parseISO } from "date-fns";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useLanguage } from "@/context/language-context";
import { getTranslation } from "@/lib/i18n";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, Search, LineChart as LineChartIcon, BrainCircuit } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Separator } from "@/components/ui/separator";

type CombinedPricePoint = {
  date: string;
  previous?: number;
  predicted?: number;
};

export default function MarketPricesPage() {
  const { language } = useLanguage();
  const t = getTranslation(language);

  const [cropName, setCropName] = useState("Wheat");
  const [location, setLocation] = useState("Punjab");
  const [result, setResult] = useState<GetMarketPriceAnalysisOutput | null>(
    null
  );
  const [chartData, setChartData] = useState<CombinedPricePoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName || !location) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    setHasSearched(true);

    try {
      const analysisResult = await getMarketPriceAnalysis({
        cropName,
        location,
        language,
      });
      setResult(analysisResult);

      // Combine previous and predicted prices for the chart
      const combined: CombinedPricePoint[] = [
        ...analysisResult.previousPrices.map((p) => ({
          date: p.date,
          previous: p.price,
        })),
        ...analysisResult.predictedPrices.map((p) => ({
          date: p.date,
          predicted: p.price,
        })),
      ];
      setChartData(combined);
    } catch (err) {
      console.error("Error fetching analysis:", err);
      setError(
        "Failed to generate market analysis. The AI model might be unavailable or an unexpected error occurred. Please try again later."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const chartConfig = {
    previous: {
      label: t.previousPrice,
      color: "hsl(var(--chart-1))",
    },
    predicted: {
      label: t.predictedPrice,
      color: "hsl(var(--chart-2))",
    },
  };

  return (
    <div className="w-full">
      <Card>
        <CardHeader>
          <CardTitle>{t.marketAnalysisTitle}</CardTitle>
          <CardDescription>
            {t.marketAnalysisDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form
            onSubmit={handleSearch}
            className="grid sm:grid-cols-3 gap-4"
          >
            <Input
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              placeholder={t.cropNamePlaceholder}
              disabled={isLoading}
            />
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t.locationPlaceholderMarket}
              disabled={isLoading}
            />
            <Button
              type="submit"
              disabled={isLoading || !cropName || !location}
              className="sm:col-span-3 lg:col-span-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t.analyzing}...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  {t.getAnalysis}
                </>
              )}
            </Button>
          </form>

          <Separator />

          <div className="mt-6">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4">{t.analyzingMarket}</p>
              </div>
            )}

            {!isLoading && error && (
              <Alert variant="destructive">
                <BrainCircuit className="h-4 w-4" />
                <AlertTitle>{t.analysisFailed}</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {!isLoading && !error && !hasSearched && (
              <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
                <LineChartIcon className="h-16 w-16" />
                <p className="mt-4 font-semibold">{t.readyForInsights}</p>
                <p className="text-sm">
                  {t.enterCropLocation}
                </p>
              </div>
            )}
            {result && chartData.length > 0 && (
              <div className="space-y-8">
                <div>
                    <h3 className="text-xl font-semibold mb-4 text-center">
                        {t.priceTrendFor.replace('{cropName}', cropName).replace('{location}', location)}
                    </h3>
                    <ChartContainer config={chartConfig} className="h-[400px] w-full">
                        <ResponsiveContainer>
                        <LineChart data={chartData}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                            dataKey="date"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={(value) => format(parseISO(value), "MMM d")}
                            />
                            <YAxis
                             tickFormatter={(value) => `₹${value}`}
                             width={80}
                            />
                            <ChartTooltip
                                content={<ChartTooltipContent
                                    formatter={(value, name) => (
                                        <div className="flex flex-col">
                                            <span className="text-sm font-semibold">{name === 'previous' ? t.previousPrice : t.predictedPrice}</span>
                                            <span className="text-sm">{t.pricePerQuintal.replace('{value}', value.toLocaleString())}</span>
                                        </div>
                                    )}
                                    labelFormatter={(label) => format(parseISO(label), "eeee, MMM d")}
                                />}
                            />
                             <Legend />
                            <Line
                            dataKey="previous"
                            type="monotone"
                            stroke="var(--color-previous)"
                            strokeWidth={2}
                            dot={true}
                            name={t.previousPrice}
                            />
                            <Line
                            dataKey="predicted"
                            type="monotone"
                            stroke="var(--color-predicted)"
                            strokeWidth={2}
                            strokeDasharray="5 5"
                            dot={true}
                            name={t.predictedPrice}
                            />
                        </LineChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </div>
                 <Separator />
                <div>
                     <h3 className="text-xl font-semibold mb-2 flex items-center gap-2">
                        <BrainCircuit className="h-5 w-5 text-primary" />
                        {t.aiAnalysisAdvice}
                    </h3>
                    <div className="prose prose-sm max-w-none text-card-foreground">
                         {result.analysis.split('\n').filter(line => line.trim()).map((line, index) => {
                            const trimmedLine = line.trim();
                            if (trimmedLine.startsWith('###')) {
                              return <h4 key={index} className="font-bold text-lg mt-4 mb-2">{trimmedLine.replace('###', '').trim()}</h4>;
                            }
                            if (trimmedLine.startsWith('**') && trimmedLine.endsWith('**')) {
                                return <p key={index} className="font-semibold my-1">{trimmedLine.replace(/\*\*/g, '')}</p>;
                            }
                            if (trimmedLine.startsWith('- ')) {
                              return <li key={index} className="ml-4 list-disc">{trimmedLine.substring(2)}</li>;
                            }
                            return <p key={index}>{trimmedLine}</p>;
                          })}
                    </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
