
"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  generateSoilRecommendations,
  GenerateSoilRecommendationsOutput,
} from "@/ai/flows/generate-soil-recommendations";
import { useLanguage } from "@/context/language-context";
import { getTranslation } from "@/lib/i18n";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Leaf, TestTube } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";

const formSchema = z.object({
  soilType: z.string().min(2, "Soil type is required."),
  soilPh: z.coerce.number().min(0).max(14, "pH must be between 0 and 14."),
  nitrogen: z.coerce.number().min(0, "Nitrogen value must be positive."),
  phosphorus: z.coerce.number().min(0, "Phosphorus value must be positive."),
  potassium: z.coerce.number().min(0, "Potassium value must be positive."),
  previousCrop: z.string().min(2, "Previous crop is required."),
  location: z.string().min(2, "Location is required."),
  cropsDesired: z.string().min(2, "Desired crops are required."),
});

export default function SoilHealthPage() {
  const { language } = useLanguage();
  const t = getTranslation(language);

  const [result, setResult] = useState<GenerateSoilRecommendationsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      soilType: "",
      soilPh: 7.0,
      nitrogen: 280,
      phosphorus: 25,
      potassium: 150,
      previousCrop: "",
      location: "",
      cropsDesired: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const result = await generateSoilRecommendations({...values, language});
      setResult(result);
    } catch (error) {
      console.error("Error generating recommendations:", error);
      toast({
        variant: "destructive",
        title: t.analysisFailed,
        description: "Failed to generate recommendations. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-8 md:grid-cols-2 max-w-6xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>{t.cropAdvisorTitle}</CardTitle>
          <CardDescription>
            {t.cropAdvisorDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="soilType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.soilType}</FormLabel>
                      <FormControl>
                        <Input
                          placeholder={t.soilTypePlaceholder}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.location}</FormLabel>
                      <FormControl>
                        <Input placeholder={t.locationPlaceholder} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="soilPh"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.soilPh}</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                 <FormField
                  control={form.control}
                  name="nitrogen"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.nitrogen}</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder={t.npkUnit} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="phosphorus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.phosphorus}</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder={t.npkUnit} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="potassium"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.potassium}</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder={t.npkUnit} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="cropsDesired"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.desiredCrops}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.desiredCropsPlaceholder} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="previousCrop"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.previousCrop}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.previousCropPlaceholder} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t.generatingReport}
                  </>
                ) : (
                  t.getRecommendations
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>{t.recommendationsTitle}</CardTitle>
          <CardDescription>
            {t.recommendationsDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="mt-4">{t.analyzingSoil}</p>
            </div>
          )}
          {!isLoading && !result && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
              <Leaf className="h-16 w-16" />
              <p className="mt-4">{t.reportWaiting}</p>
              <p className="text-sm">{t.fillFormPrompt}</p>
            </div>
          )}
          {result && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                  <TestTube className="h-5 w-5 text-primary" />
                  {t.currentConditions}
                </h3>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t.parameter}</TableHead>
                        <TableHead>{t.value}</TableHead>
                        <TableHead>{t.status}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.currentConditions.map((condition) => (
                        <TableRow key={condition.parameter}>
                          <TableCell className="font-medium">{condition.parameter}</TableCell>
                          <TableCell>{condition.value}</TableCell>
                          <TableCell>{condition.status}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
              <Separator/>
              <div className="prose prose-sm max-w-none text-card-foreground">
                {result.recommendations.split("\n").map((line, index) => {
                  if (line.startsWith("###")) {
                    return (
                      <h3
                        key={index}
                        className="font-bold text-lg mt-4 mb-2"
                      >
                        {line.replace("###", "").trim()}
                      </h3>
                    );
                  }
                  if (line.startsWith("**")) {
                    return (
                      <p key={index} className="font-semibold my-1">
                        {line.replace(/\*\*/g, "")}
                      </p>
                    );
                  }
                  return <p key={index}>{line}</p>;
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
