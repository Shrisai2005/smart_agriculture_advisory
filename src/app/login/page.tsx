
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/icons";
import Link from "next/link";
import { Loader2, Languages } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/auth-context";
import { useLanguage } from "@/context/language-context";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { languages, getTranslation } from "@/lib/i18n";

export default function LoginPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { login } = useAuth();
  const router = useRouter();
  const { language, setLanguage } = useLanguage();
  const t = getTranslation(language);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // This is a placeholder for real authentication
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    login({ name, phone });

    toast({
      title: "Login Successful",
      description: `${t.welcome}, ${name}!`,
    });
    
    // The redirect will be handled by the layout now
    // router.push("/"); 

    // We can set loading to false, but the component will unmount on redirect anyway
    // setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm glassmorphic">
        <CardHeader className="text-center">
          <Link href="/" className="mb-4 inline-block pointer-events-none">
            <Logo />
          </Link>
          <CardTitle className="text-2xl font-headline">{t.welcome}</CardTitle>
          <CardDescription>
            {t.loginPrompt}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="language" className="flex items-center gap-2">
                    <Languages className="w-4 h-4" />
                    {t.language}
                </Label>
                <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger id="language">
                        <SelectValue placeholder={t.selectLanguage} />
                    </SelectTrigger>
                    <SelectContent>
                        {languages.map((lang) => (
                        <SelectItem key={lang.value} value={lang.value}>
                            {lang.label}
                        </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                <Label htmlFor="name">{t.fullName}</Label>
                <Input
                    id="name"
                    type="text"
                    placeholder={t.namePlaceholder}
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isLoading}
                />
                </div>
                <div className="space-y-2">
                <Label htmlFor="phone">{t.phoneNumber}</Label>
                <Input
                    id="phone"
                    type="tel"
                    placeholder="+91-123-456-7890"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={isLoading}
                />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                    <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t.pleaseWait}
                    </>
                ) : (
                    t.login
                )}
                </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
