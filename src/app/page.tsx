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

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === "hero-background");

  const featureCards = [
    {
      icon: Bot,
      title: "Multilingual AI Chatbot",
      description: "Get real-time crop advice and soil health guidance in your local language through text or voice.",
    },
    {
      icon: Leaf,
      title: "Soil Health Advisor",
      description: "Receive personalized recommendations to improve soil health and manage nutrients effectively.",
    },
    {
      icon: Bug,
      title: "AI Pest Detection",
      description: "Upload an image of an affected crop to quickly identify pests and diseases and get solutions.",
    },
    {
      icon: Cloud,
      title: "Localized Weather Alerts",
      description: "Stay ahead of adverse weather with real-time, location-specific forecasts and alerts.",
    },
    {
      icon: LineChart,
      title: "Market Price Tracker",
      description: "Access up-to-date market prices to sell your produce at the best possible time and price.",
    },
    {
      icon: Sprout,
      title: "Feedback-Driven System",
      description: "Our platform continuously improves based on your feedback to better serve your needs.",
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
    <div className="flex flex-col min-h-screen">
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
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 max-w-4xl px-4">
            <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight text-shadow">
              Empowering Small Farmers with Smart Crop Advisory
            </h1>
            <p className="mt-4 text-lg md:text-xl max-w-2xl mx-auto text-shadow-sm">
              Bridging the technology gap for India's small and marginal farmers with AI-powered, localized, and accessible agricultural solutions.
            </p>
            <Button asChild size="lg" className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90">
              <Link href="#solution">
                Explore the Solution <ArrowRight className="ml-2 h-5 w-5" />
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
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Soil Degradation</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Lack of proper soil testing leads to nutrient imbalance and reduced yields.</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Chemical Overuse</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Excessive use of fertilizers and pesticides harms the environment and increases costs.</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Lack of Localized Tools</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Generic advice often fails to address specific local conditions and crop varieties.</p>
                    </CardContent>
                </Card>
                <Card>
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
              Sasyarakshak provides a comprehensive suite of tools designed to be powerful, yet simple to use.
            </p>
            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {featureCards.map((feature) => (
                <Card key={feature.title} className="flex flex-col">
                  <CardHeader className="flex-row items-center gap-4">
                    <feature.icon className="w-8 h-8 text-primary" />
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Impact Section */}
          <section id="impact">
            <h2 className="text-3xl font-bold text-center font-headline sm:text-4xl">Creating a Positive Impact</h2>
             <div className="mt-12 grid gap-8 md:grid-cols-3">
               {impactCards.map((card) => (
                <Card key={card.title} className="text-center">
                    <CardHeader>
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                            <card.icon className="h-6 w-6 text-primary" />
                        </div>
                        <CardTitle>{card.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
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
                <Card key={outcome.label} className="text-center">
                  <CardContent className="pt-6">
                    <outcome.icon className="w-10 h-10 text-accent mx-auto" />
                    <div className="mt-4 text-3xl font-bold text-primary">{outcome.stat}</div>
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
                <div key={stakeholder.name} className="flex flex-col items-center gap-2">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                    <stakeholder.icon className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="font-medium">{stakeholder.name}</p>
                </div>
              ))}
            </div>
          </section>

          {/* About Section */}
          <section id="about">
             <Card className="bg-secondary">
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">About the Project</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-secondary-foreground">This project is an initiative under the theme of Agriculture/FoodTech, supported by the Government of Punjab and the Department of Higher Education. Our mission is to leverage software and AI technology to build a more sustainable and profitable future for small-scale agriculture.</p>
                </CardContent>
            </Card>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
