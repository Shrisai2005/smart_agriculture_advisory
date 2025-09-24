"use client";

import { useState } from "react";
import { getGovernmentSchemes } from "@/ai/flows/get-government-schemes";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, Search, Banknote, Landmark, Link as LinkIcon, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

type Scheme = {
  name: string;
  description: string;
  eligibility: string;
  link: string;
};

export default function SchemesAndLoansPage() {
  const [cropName, setCropName] = useState("");
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const result = await getGovernmentSchemes({ cropName: cropName.trim() });
      setSchemes(result.schemes);
    } catch (err) {
      console.error("Error fetching schemes:", err);
      setError("Failed to fetch schemes. The AI model might be unavailable or an unexpected error occurred. Please try again later.");
      setSchemes([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Government Schemes & Loans</CardTitle>
          <CardDescription>
            Find agricultural schemes and loans from the Government of India. Enter a crop name to find relevant programs.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSearch} className="flex w-full items-center space-x-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder="Enter crop name (e.g., Rice, Wheat) or leave blank for general schemes"
                className="pl-10"
                disabled={isLoading}
              />
            </div>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
              <span className="sr-only sm:not-sr-only sm:ml-2">Search</span>
            </Button>
          </form>

          <Separator />

          <div className="mt-6">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4">Searching for relevant schemes...</p>
              </div>
            )}

            {!isLoading && error && (
              <Alert variant="destructive">
                <Info className="h-4 w-4" />
                <AlertTitle>Search Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {!isLoading && !error && hasSearched && schemes.length === 0 && (
                <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                    <Banknote className="h-16 w-16" />
                    <p className="mt-4 font-semibold">No schemes found.</p>
                    <p className="text-sm">Try a different crop or search without specifying a crop for general schemes.</p>
                </div>
            )}

            {!isLoading && !error && !hasSearched && (
                 <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                    <Landmark className="h-16 w-16" />
                    <p className="mt-4">Find schemes tailored to your needs.</p>
                    <p className="text-sm">Enter a crop name above or search to see all major schemes.</p>
                </div>
            )}

            {!isLoading && schemes.length > 0 && (
              <Accordion type="single" collapsible className="w-full">
                {schemes.map((scheme, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left hover:no-underline">
                        <span className="font-semibold text-primary">{scheme.name}</span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold">Description</h4>
                          <p className="text-sm text-muted-foreground">{scheme.description}</p>
                        </div>
                        <div>
                          <h4 className="font-semibold">Eligibility</h4>
                          <p className="text-sm text-muted-foreground">{scheme.eligibility}</p>
                        </div>
                        <div>
                          <Button asChild variant="link" className="p-0 h-auto">
                            <Link href={scheme.link} target="_blank" rel="noopener noreferrer">
                              Learn More <LinkIcon className="ml-2 h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
