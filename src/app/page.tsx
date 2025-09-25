
"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bot,
  Leaf,
  Bug,
  Cloud,
  LineChart,
  Users,
  Sprout,
  HeartHandshake,
  Building,
  Lightbulb,
  ArrowRight,
  TrendingUp,
  CircleDollarSign,
  Recycle,
  BarChart,
} from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Footer } from "@/components/layout/footer";
import { useLanguage } from "@/context/language-context";
import { getTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function Home() {
  const { language } = useLanguage();
  const t = getTranslation(language);
  const heroImage = PlaceHolderImages.find((img) => img.id === "hero-background");

  const featureCards = [
    {
      icon: Bot,
      title: t.aiChatbot,
      description: "Get real-time crop advice and soil health guidance in your local language through text or voice.",
      href: "/tools/chatbot",
    },
    {
      icon: Leaf,
      title: t.cropAdvisor,
      description: "Receive personalized recommendations for soil health and crop management to boost your yield.",
      href: "/tools/soil-health",
    },
    {
      icon: Bug,
      title: t.pestDetection,
      description: "Upload an image of an affected crop to quickly identify pests and diseases and get solutions.",
      href: "/tools/pest-detection",
    },
    {
      icon: Cloud,
      title: t.weatherAlerts,
      description: "Stay ahead of adverse weather with real-time, location-specific forecasts and alerts.",
      href: "/tools/weather",
    },
    {
      icon: LineChart,
      title: t.marketPrices,
      description: "Access up-to-date market prices to sell your produce at the best possible time and price.",
      href: "/tools/market-prices",
    },
    {
      icon: Sprout,
      title: "Feedback-Driven System",
      description: "Our platform continuously improves based on your feedback to better serve your needs.",
      href: "/contact",
    },
  ];

  const impactCards = [
    {
      icon: TrendingUp,
      title: "For Farmers",
      description: "Increased crop yield, better income, and reduced operational costs.",
    },
    {
      icon: Recycle,
      title: "For Environment",
      description: "Promotes sustainable farming practices and reduces chemical usage.",
    },
    {
      icon: HeartHandshake,
      title: "For Society",
      description: "Strengthens food security and supports the livelihood of small farmers.",
    },
  ];

  const outcomeCards = [
    { icon: BarChart, stat: "20-30%", label: "Higher Yield" },
    { icon: CircleDollarSign, stat: "Reduced", label: "Cost & Chemical Use" },
    { icon: TrendingUp, stat: "Improved", label: "Farmer Income" },
    { icon: Sprout, stat: "Sustainable", label: "Farming Practices" },
  ];

  const stakeholderCards = [
    { icon: Users, name: "Farmers" },
    { icon: HeartHandshake, name: "NGOs" },
    { icon: Building, name: "Cooperatives" },
    { icon: Building, name: "Agri Departments" },
    { icon: Lightbulb, name: "Startups" },
  ];

  return (
    <div className="flex flex-col min-h-[calc(100vh-theme(spacing.16))] -m-4 sm:-m-6">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative h-[60vh] md:h-[70vh] flex items-center justify-center text-center text-white">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              priority
              data-ai-hint={heroImage.imageHint}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
          <div className="relative z-10 max-w-4xl px-4">
            <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight text-shadow-lg [text-shadow:0_0_10px_hsl(var(--primary)),_0_0_20px_hsl(var(--primary))] text-primary-foreground">
              {t.heroTitle}
            </h1>
            <p className="mt-4 text-lg md:text-xl max-w-2xl mx-auto text-shadow-sm">
              {t.heroSubtitle}
            </p>
            <Button asChild size="lg" className="mt-8 shadow-lg transition-all duration-300 hover:shadow-primary/40">
              <Link href="#solution">
                {t.exploreSolution} <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </section>

        <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-24">
          {/* Problem Statement Section */}
          <section id="problem" className="text-center">
            <h2 className="text-3xl font-bold font-headline sm:text-4xl">The Challenge Facing Our Farmers</h2>
            <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
              Small and marginal farmers, who form the backbone of Indian agriculture, face numerous hurdles that limit their productivity and profitability.
            </p>
            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                <Card className="text-left glassmorphic transition-all duration-300 hover:border-primary/50 hover:-translate-y-1">
                    <CardHeader>
                        <CardTitle className="text-lg">Soil Degradation</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Lack of proper soil testing leads to nutrient imbalance and reduced yields.</p>
                    </CardContent>
                </Card>
                <Card className="text-left glassmorphic transition-all duration-300 hover:border-primary/50 hover:-translate-y-1">
                    <CardHeader>
                        <CardTitle className="text-lg">Chemical Overuse</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Excessive use of fertilizers and pesticides harms the environment and increases costs.</p>
                    </CardContent>
                </Card>
                <Card className="text-left glassmorphic transition-all duration-300 hover:border-primary/50 hover:-translate-y-1">
                    <CardHeader>
                        <CardTitle className="text-lg">Lack of Localized Tools</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Generic advice often fails to address specific local conditions and crop varieties.</p>
                    </CardContent>
                </Card>
                <Card className="text-left glassmorphic transition-all duration-300 hover:border-primary/50 hover:-translate-y-1">
                    <CardHeader>
                        <CardTitle className="text-lg">Access & Language Barriers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Digital illiteracy and language differences limit access to crucial information.</p>
                    </CardContent>
                </Card>
            </div>
             <div className="mt-8">
              <p className="text-xl font-semibold text-primary">
                An astonishing 86% of India's farmers are small or marginal.
              </p>
              <p className="text-sm text-muted-foreground">(NABARD, 2022)</p>
            </div>
          </section>

          {/* Solution / Features Section */}
          <section id="solution">
            <h2 className="text-3xl font-bold text-center font-headline sm:text-4xl">Our Integrated Solution</h2>
            <p className="mt-4 max-w-3xl mx-auto text-center text-lg text-muted-foreground">
              Krishimitra provides a comprehensive suite of tools designed to be powerful, yet simple to use.
            </p>
            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {featureCards.map((feature) => (
                <Link href={feature.href} key={feature.title} className="group">
                  <Card className={cn("glassmorphic flex flex-col h-full transition-all duration-300 hover:shadow-xl hover:shadow-primary/20 hover:-translate-y-2 hover:border-primary/50")}>
                    <CardHeader className="flex-row items-start gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                        <feature.icon className="w-6 h-6 text-primary" />
                      </div>
                      <CardTitle>{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>

          {/* Impact Section */}
          <section id="impact">
            <h2 className="text-3xl font-bold text-center font-headline sm:text-4xl">Creating a Positive Impact</h2>
             <div className="mt-12 grid gap-8 md:grid-cols-3">
               {impactCards.map((card) => (
                <Card key={card.title} className="text-center glassmorphic transition-all duration-300 hover:shadow-accent/20 hover:border-accent/50">
                    <CardHeader>
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-accent/10 border border-accent/20">
                            <card.icon className="h-10 w-10 text-accent" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <CardTitle className="text-xl mb-2">{card.title}</CardTitle>
                        <p className="text-muted-foreground">{card.description}</p>
                    </CardContent>
                </Card>
               ))}
            </div>
          </section>

          {/* Expected Outcomes Section */}
          <section id="outcomes">
            <h2 className="text-3xl font-bold text-center font-headline sm:text-4xl">Expected Outcomes</h2>
            <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-4">
              {outcomeCards.map((outcome) => (
                <Card key={outcome.label} className="text-center glassmorphic">
                  <CardContent className="pt-6">
                    <outcome.icon className="w-10 h-10 text-primary mx-auto" />
                    <div className="mt-4 text-3xl font-bold text-foreground">{outcome.stat}</div>
                    <p className="text-muted-foreground">{outcome.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Stakeholders Section */}
          <section id="stakeholders">
            <h2 className="text-3xl font-bold text-center font-headline sm:text-4xl">Our Collaborative Ecosystem</h2>
            <div className="mt-12 flex flex-wrap justify-center gap-8">
              {stakeholderCards.map((stakeholder) => (
                <div key={stakeholder.name} className="flex flex-col items-center gap-3">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted border border-border transition-all duration-300 hover:bg-primary/20 hover:border-primary/50 group">
                    <stakeholder.icon className="h-8 w-8 text-muted-foreground transition-all duration-300 group-hover:text-primary" />
                  </div>
                  <p className="font-medium">{stakeholder.name}</p>
                </div>
              ))}
            </div>
          </section>

          {/* About Section */}
          <section id="about">
             <Card className="glassmorphic bg-primary/10 border-primary/20">
                <CardHeader>
                    <CardTitle className="text-2xl font-headline text-primary">About the Project</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-primary-foreground/80">This project is an initiative under the theme of Agriculture/FoodTech, supported by the Government of Punjab and the Department of Higher Education. Our mission is to leverage software and AI technology to build a more sustainable and profitable future for small-scale agriculture.</p>
                </CardContent>
            </Card>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
