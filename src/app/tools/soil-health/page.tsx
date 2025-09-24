"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  generateSoilRecommendations,
  GenerateSoilRecommendationsOutput,
} from "@/ai/flows/generate-soil-recommendations";
import { getSoilAndCropSuggestions } from "@/ai/flows/get-soil-and-crop-suggestions";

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
import { Loader2, Leaf, Sparkles, TestTube } from "lucide-react";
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
  organicMatterContent: z
    .string()
    .min(1, "Organic matter content is required."),
  previousCrop: z.string().min(2, "Previous crop is required."),
  location: z.string().min(2, "Location is required."),
  cropsDesired: z.string().min(2, "Desired crops are required."),
});

export default function SoilHealthPage() {
  const [result, setResult] = useState<GenerateSoilRecommendationsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      soilType: "",
      soilPh: 7.0,
      organicMatterContent: "",
      previousCrop: "",
      location: "",
      cropsDesired: "",
    },
  });

  const handleGetSuggestions = async () => {
    const { soilType, location } = form.getValues();
    if (!soilType || !location) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please fill in Soil Type and Location first.",
      });
      return;
    }
    setIsSuggesting(true);
    try {
      const suggestions = await getSoilAndCropSuggestions({
        soilType,
        location,
      });
      form.setValue("soilPh", suggestions.soilPh);
      form.setValue("organicMatterContent", suggestions.organicMatterContent);
      form.setValue("cropsDesired", suggestions.cropsDesired);
      toast({
        title: "Suggestions Loaded",
        description: "AI-powered suggestions have been filled into the form.",
      });
    } catch (error) {
      console.error("Error getting suggestions:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not fetch suggestions. Please try again.",
      });
    } finally {
      setIsSuggesting(false);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const result = await generateSoilRecommendations(values);
      setResult(result);
    } catch (error) {
      console.error("Error generating recommendations:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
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
          <CardTitle>Crop Advisor</CardTitle>
          <CardDescription>
            Fill in your farm's details to get personalized crop and soil health
            recommendations.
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
                      <FormLabel>Soil Type</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Sandy Loam, Clay"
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
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Punjab, India" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGetSuggestions}
                    disabled={isSuggesting}
                    className="text-sm bg-background px-4"
                  >
                    {isSuggesting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-2 h-4 w-4 text-accent" />
                    )}
                    Get AI Suggestions
                  </Button>
                </div>
              </div>

              <FormField
                control={form.control}
                name="soilPh"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Soil pH</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="organicMatterContent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Organic Matter Content (%)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 2.5%" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cropsDesired"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Desired Crops to Grow</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Cotton, Rice" {...field} />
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
                    <FormLabel>Previous Crop</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Wheat, Fallow" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Report...
                  </>
                ) : (
                  "Get Final Recommendations"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>AI-Powered Recommendations</CardTitle>
          <CardDescription>
            Your personalized soil improvement plan will appear here.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="mt-4">Analyzing your soil data...</p>
            </div>
          )}
          {!isLoading && !result && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
              <Leaf className="h-16 w-16" />
              <p className="mt-4">Your report is waiting.</p>
              <p className="text-sm">Fill out the form to get started.</p>
            </div>
          )}
          {result && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                  <TestTube className="h-5 w-5 text-primary" />
                  Current Conditions Analysis
                </h3>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Parameter</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Status</TableHead>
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
