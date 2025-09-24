"use client";

import { useState } from "react";
import Image from "next/image";
import { detectCropPestsAndDiseases } from "@/ai/flows/detect-crop-pests-and-diseases";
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
import { Loader2, Bug, Upload, FlaskConical, AlertTriangle, FileHeart, ShieldCheck } from "lucide-react";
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


type DetectionResult = {
  pestOrDisease: string;
  diagnosis: string;
  solution: string;
  fertiliserAndMedicine: { name: string; price: string }[];
};

export default function PestDetectionPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<DetectionResult | null>(null);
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
      });
      setResult(response);
    } catch (err) {
      console.error("Error detecting pest/disease:", err);
      setError("Failed to analyze the image. The AI model might be unable to process this image, or an unexpected error occurred. Please try a different image.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-2 max-w-6xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>AI-Powered Pest & Disease Detection</CardTitle>
          <CardDescription>
            Upload a photo of an affected crop to get an instant diagnosis and
            solution.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="crop-image">Upload Crop Image</Label>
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
                <p>Image preview will appear here</p>
              </div>
            )}
          </div>
          <Button onClick={handleSubmit} disabled={!file || isLoading} className="w-full">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Bug className="mr-2 h-4 w-4" />
                Detect Pest/Disease
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Analysis Report</CardTitle>
          <CardDescription>
            The analysis results will be displayed below.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Analysis Failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="mt-4">The AI is inspecting your image...</p>
            </div>
          )}

          {!isLoading && !result && !error && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                <Bug className="h-16 w-16" />
                <p className="mt-4">Awaiting image for analysis.</p>
                <p className="text-sm">Upload an image to begin.</p>
            </div>
          )}
          
          {result && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Bug className="h-5 w-5 text-destructive" />
                  Identified Issue
                </h3>
                <p className="text-xl font-bold text-primary">{result.pestOrDisease}</p>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <FileHeart className="h-5 w-5 text-primary" />
                  Diagnosis
                </h3>
                <div className="prose prose-sm max-w-none mt-2">
                  <p>{result.diagnosis}</p>
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <FlaskConical className="h-5 w-5 text-primary" />
                  Recommended Solution
                </h3>
                <div className="prose prose-sm max-w-none mt-2">
                  <p>{result.solution}</p>
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  Suitable Fertiliser & Medicine
                </h3>
                <div className="prose prose-sm max-w-none mt-2 rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead className="text-right">Estimated Price</TableHead>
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
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
