
"use client";

import { useState } from "react";
import Image from "next/image";
import { detectCropPestsAndDiseases, DetectCropPestsAndDiseasesOutput } from "@/ai/flows/detect-crop-pests-and-diseases";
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
import { Label } from "@/components/ui/label";
import { Loader2, Bug, Upload, FlaskConical, AlertTriangle, FileHeart, ShieldCheck, HelpCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function PestDetectionPage() {
  const { language } = useLanguage();
  const t = getTranslation(language);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<DetectCropPestsAndDiseasesOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pestImage = PlaceHolderImages.find((img) => img.id === 'pest-on-leaf');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      setError(null);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async () => {
    if (!preview) {
      setError("Please select an image file first.");
      return;
    }

    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await detectCropPestsAndDiseases({
        photoDataUri: preview,
        language: language,
      });
      setResult(response);
    } catch (err) {
      console.error("Error detecting pest/disease:", err);
      setError("Failed to analyze the image. The AI model might be unable to process this image, or an unexpected error occurred. Please try a different image.");
    } finally {
      setIsLoading(false);
    }
  };

  const isRelevantResult = result && result.isRelevant;
  const isIrrelevantResult = result && !result.isRelevant;

  return (
    <div className="grid gap-8 md:grid-cols-2 max-w-6xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>{t.pestDetectionTitle}</CardTitle>
          <CardDescription>
            {t.pestDetectionDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="crop-image">{t.uploadImage}</Label>
            <Input id="crop-image" type="file" accept="image/*" onChange={handleFileChange} />
          </div>
          <div className="aspect-video w-full border-2 border-dashed rounded-lg flex items-center justify-center bg-muted/50 overflow-hidden">
            {preview ? (
              <Image
                src={preview}
                alt="Crop preview"
                width={600}
                height={400}
                className="object-contain h-full w-full"
              />
            ) : pestImage ? (
                <Image
                src={pestImage.imageUrl}
                alt={pestImage.description}
                width={600}
                height={400}
                data-ai-hint={pestImage.imageHint}
                className="object-cover h-full w-full opacity-30"
              />
            ) : (
              <div className="text-center text-muted-foreground p-4">
                <Upload className="mx-auto h-12 w-12" />
                <p>{t.imagePreview}</p>
              </div>
            )}
          </div>
          <Button onClick={handleSubmit} disabled={!file || isLoading} className="w-full">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t.analyzing}...
              </>
            ) : (
              <>
                <Bug className="mr-2 h-4 w-4" />
                {t.detect}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>{t.analysisReport}</CardTitle>
          <CardDescription>
            {t.reportDisplay}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>{t.analysisFailed}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="mt-4">The AI is inspecting your image...</p>
            </div>
          )}
          
          {isIrrelevantResult && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
              <HelpCircle className="h-16 w-16 text-amber-500" />
              <p className="mt-4 font-semibold">No specific pest or disease identified.</p>
              <p className="text-sm">The uploaded image does not appear to show an affected crop. Please try a different photo.</p>
            </div>
          )}

          {!isLoading && !result && !error && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                <Bug className="h-16 w-16" />
                <p className="mt-4">{t.awaitingImage}</p>
                <p className="text-sm">{t.uploadToBegin}</p>
            </div>
          )}
          
          {isRelevantResult && result.pestOrDisease && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Bug className="h-5 w-5 text-destructive" />
                  {t.identifiedIssue}
                </h3>
                <p className="text-xl font-bold text-primary">{result.pestOrDisease}</p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <FileHeart className="h-5 w-5 text-primary" />
                  {t.diagnosis}
                </h3>
                <div className="prose prose-sm max-w-none mt-2">
                  <p>{result.diagnosis}</p>
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <FlaskConical className="h-5 w-5 text-primary" />
                  {t.recommendedSolution}
                </h3>
                <div className="prose prose-sm max-w-none mt-2">
                  <p>{result.solution}</p>
                </div>
              </div>
              <Separator />
              {result.fertiliserAndMedicine && result.fertiliserAndMedicine.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                    {t.fertilizerAndMedicine}
                  </h3>
                  <div className="prose prose-sm max-w-none mt-2 rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t.product}</TableHead>
                          <TableHead className="text-right">{t.estimatedPrice}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {result.fertiliserAndMedicine.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{item.name}</TableCell>
                            <TableCell className="text-right">{item.price}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
