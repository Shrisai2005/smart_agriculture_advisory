
"use client";

import { useState } from "react";
import { getGovernmentSchemes, GetGovernmentSchemesOutput } from "@/ai/flows/get-government-schemes";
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
import { Loader2, Search, Banknote, Landmark, Link as LinkIcon, Info, HandHelping, PiggyBank } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

type Program = {
  name: string;
  description: string;
  eligibility: string;
  link: string;
};

export default function SchemesAndLoansPage() {
  const { language } = useLanguage();
  const t = getTranslation(language);

  const [cropName, setCropName] = useState("");
  const [results, setResults] = useState<GetGovernmentSchemesOutput>({ schemes: [], loans: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const result = await getGovernmentSchemes({ cropName: cropName.trim(), language: language });
      setResults(result);
    } catch (err) {
      console.error("Error fetching schemes:", err);
      setError("Failed to fetch schemes. The AI model might be unavailable or an unexpected error occurred. Please try again later.");
      setResults({ schemes: [], loans: [] });
    } finally {
      setIsLoading(false);
    }
  };

  const renderProgramList = (programs: Program[], title: string, icon: React.ReactNode) => (
    <div>
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            {icon}
            {title}
        </h3>
        {programs.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
            {programs.map((program, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left hover:no-underline">
                    <span className="font-semibold text-primary">{program.name}</span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold">{t.diagnosis}</h4>
                      <p className="text-sm text-muted-foreground">{program.description}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold">Eligibility</h4>
                      <p className="text-sm text-muted-foreground">{program.eligibility}</p>
                    </div>
                    <div>
                      <Button asChild variant="link" className="p-0 h-auto">
                        <Link href={program.link} target="_blank" rel="noopener noreferrer">
                          {t.learnMore} <LinkIcon className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
            <p className="text-muted-foreground text-sm">{t.noProgramsFound}</p>
        )}
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>{t.schemesTitle}</CardTitle>
          <CardDescription>
            {t.schemesDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSearch} className="flex w-full items-center space-x-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder={t.schemesCropPlaceholder}
                className="pl-10"
                disabled={isLoading}
              />
            </div>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
              <span className="sr-only sm:not-sr-only sm:ml-2">{t.search}</span>
            </Button>
          </form>

          <Separator />

          <div className="mt-6">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4">{t.searchingPrograms}</p>
              </div>
            )}

            {!isLoading && error && (
              <Alert variant="destructive">
                <Info className="h-4 w-4" />
                <AlertTitle>{t.analysisFailed}</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            {!isLoading && !error && !hasSearched && (
                 <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                    <Landmark className="h-16 w-16" />
                    <p className="mt-4">{t.findPrograms}</p>
                    <p className="text-sm">{t.enterCropToFind}</p>
                </div>
            )}

            {!isLoading && !error && hasSearched && results.schemes.length === 0 && results.loans.length === 0 && (
                <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                    <Banknote className="h-16 w-16" />
                    <p className="mt-4 font-semibold">{t.noProgramsFound}</p>
                    <p className="text-sm">{t.tryDifferentCrop}</p>
                </div>
            )}


            {!isLoading && !error && hasSearched && (results.schemes.length > 0 || results.loans.length > 0) && (
              <div className="space-y-8">
                {renderProgramList(results.schemes, t.govtSchemes, <HandHelping className="w-6 h-6 text-primary" />)}
                {results.schemes.length > 0 && results.loans.length > 0 && <Separator />}
                {renderProgramList(results.loans, t.govtLoans, <PiggyBank className="w-6 h-6 text-primary" />)}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
