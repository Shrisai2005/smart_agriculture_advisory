
"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  generateSoilRecommendations,
  GenerateSoilRecommendationsOutput,
} from "@/ai/flows/generate-soil-recommendations";
import { 
  getCropDetails,
  GetCropDetailsOutput 
} from "@/ai/flows/get-crop-details";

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
import { Loader2, Leaf, TestTube, Sprout, ChevronsRight } from "lucide-react";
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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";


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

type CropDetails = GetCropDetailsOutput & { cropName: string };

export default function SoilHealthPage() {
  const { language } = useLanguage();
  const t = getTranslation(language);

  const [recommendations, setRecommendations] = useState<GenerateSoilRecommendationsOutput | null>(null);
  const [cropDetails, setCropDetails] = useState<CropDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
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
    setRecommendations(null);
    setCropDetails(null);
    try {
      const result = await generateSoilRecommendations({...values, language});
      setRecommendations(result);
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

  const handleCropClick = async (cropName: string) => {
    setIsDetailsLoading(true);
    setCropDetails(null);
    try {
      const details = await getCropDetails({ cropName, language });
      setCropDetails({ ...details, cropName });
    } catch (error) {
      console.error("Error fetching crop details:", error);
      toast({
        variant: "destructive",
        title: "Details Error",
        description: `Failed to fetch details for ${cropName}. Please try again.`,
      });
    } finally {
      setIsDetailsLoading(false);
    }
  };

  const renderDetailList = (title: string, items: string[]) => (
    <div>
        <h4 className="font-semibold">{title}</h4>
        <ul className="list-disc pl-5 mt-1 space-y-1 text-sm text-muted-foreground">
            {items.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
    </div>
  )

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
          {!isLoading && !recommendations && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
              <Leaf className="h-16 w-16" />
              <p className="mt-4">{t.reportWaiting}</p>
              <p className="text-sm">{t.fillFormPrompt}</p>
            </div>
          )}
          {recommendations && (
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
                      {recommendations.currentConditions.map((condition) => (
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
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                    <Sprout className="h-5 w-5 text-primary" />
                    Suitable Crops to Grow
                </h3>
                <div className="flex flex-wrap gap-2">
                    {recommendations.suitableCrops.map((crop, index) => (
                       <Button 
                         key={index}
                         variant="outline"
                         size="sm"
                         onClick={() => handleCropClick(crop)}
                         disabled={isDetailsLoading}
                       >
                         {crop}
                       </Button>
                    ))}
                </div>
              </div>
              <Separator/>

              {isDetailsLoading && (
                <div className="flex items-center justify-center h-40 text-muted-foreground">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="ml-4">Fetching crop details...</p>
                </div>
              )}

              {cropDetails && (
                <div>
                    <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                        <ChevronsRight className="h-5 w-5 text-primary" />
                        Details for {cropDetails.cropName}
                    </h3>
                    <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
                        <AccordionItem value="item-1">
                            <AccordionTrigger>Varieties & Growth Duration</AccordionTrigger>
                            <AccordionContent className="space-y-4">
                                <div>
                                    <h4 className="font-semibold">Common Varieties</h4>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {cropDetails.types.map((type, index) => (
                                            <div key={index} className="bg-muted text-muted-foreground text-xs font-medium px-2.5 py-1 rounded-full">
                                                {type}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-semibold">Growth Duration</h4>
                                    <p className="text-sm text-muted-foreground">{cropDetails.growthDuration}</p>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-2">
                            <AccordionTrigger>Advantages & Disadvantages</AccordionTrigger>
                            <AccordionContent className="space-y-4">
                                {renderDetailList("Advantages", cropDetails.advantages)}
                                {renderDetailList("Disadvantages", cropDetails.disadvantages)}
                            </AccordionContent>
                        </AccordionItem>
                         <AccordionItem value="item-3">
                            <AccordionTrigger>Challenges</AccordionTrigger>
                            <AccordionContent>
                                {renderDetailList("Potential Challenges", cropDetails.challenges)}
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </div>
              )}

            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
