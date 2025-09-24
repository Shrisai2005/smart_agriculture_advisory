
"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, CircleUser, Send, Mic, Waves, Languages } from "lucide-react";
import { provideCropAdviceViaChatbot } from "@/ai/flows/provide-crop-advice-via-chatbot";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/context/language-context";
import { getTranslation, languages as i18nLanguages } from "@/lib/i18n";

type Message = {
  role: "user" | "assistant";
  content: string;
};

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const speechLanguages = [
    { value: "en-IN", label: "English" },
    { value: "hi-IN", label: "हिंदी (Hindi)" },
    { value: "kn-IN", label: "ಕನ್ನಡ (Kannada)" },
];

export default function ChatbotPage() {
  const { language } = useLanguage();
  const t = getTranslation(language);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: t.chatbotWelcome,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const recognitionRef = useRef<any | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    setSelectedLanguage(language);
  }, [language]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const result = await provideCropAdviceViaChatbot({
        query: input,
        language: selectedLanguage,
      });
      const assistantMessage: Message = {
        role: "assistant",
        content: result.advice,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error getting advice:", error);
      const errorMessage: Message = {
        role: "assistant",
        content: t.chatbotError,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMicClick = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast({
        variant: "destructive",
        title: "Unsupported Browser",
        description: "Voice recognition is not supported by your browser.",
      });
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = selectedLanguage + '-IN'; // Match speech recognition lang format
    recognition.continuous = true;
    recognition.interimResults = true;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onend = () => {
      setIsRecording(false);
      // Automatically submit the message once recording stops
      if (input.trim()) {
         // We create a synthetic event to pass to handleSendMessage
        handleSendMessage({ preventDefault: () => {} } as React.FormEvent);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setIsRecording(false);
      toast({
        variant: "destructive",
        title: "Voice Error",
        description:
          "Could not start voice recognition. Please check microphone permissions.",
      });
    };

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0])
        .map((result) => result.transcript)
        .join("");
      setInput(transcript);
    };

    recognition.start();
  };
  
  const getSpeechLanguage = (lang: string) => {
    const speechLang = speechLanguages.find(l => l.value.startsWith(lang));
    return speechLang ? speechLang.value : 'en-IN';
  }

  return (
    <Card className="w-full max-w-3xl mx-auto h-[80vh] flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot />
          {t.chatbotTitle}
        </CardTitle>
        <CardDescription>{t.chatbotDescription}</CardDescription>
        <div className="flex items-center gap-2 pt-2">
            <Languages className="w-5 h-5 text-muted-foreground" />
            <Select value={selectedLanguage} onValueChange={(val) => setSelectedLanguage(val as "en" | "hi" | "kn")}>
            <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t.selectLanguage} />
            </SelectTrigger>
            <SelectContent>
                {i18nLanguages.map((lang) => (
                <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                </SelectItem>
                ))}
            </SelectContent>
            </Select>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-full pr-4">
          <div className="space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={cn(
                  "flex items-start gap-3",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {message.role === "assistant" && (
                  <Avatar>
                    <AvatarFallback>
                      <Bot />
                    </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    "max-w-[75%] rounded-lg p-3 text-sm",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  )}
                >
                  {message.content}
                </div>
                {message.role === "user" && (
                  <Avatar>
                    <AvatarFallback>
                      <CircleUser />
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3 justify-start">
                <Avatar>
                  <AvatarFallback>
                    <Bot />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-lg p-3 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse delay-75"></div>
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse delay-150"></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter>
        <form
          onSubmit={handleSendMessage}
          className="flex w-full items-center space-x-2"
        >
          <div className="relative flex-1">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isRecording ? t.chatbotListening : t.chatbotInputPlaceholder
              }
              className="pr-20"
              disabled={isLoading}
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="absolute right-9 top-1/2 -translate-y-1/2"
              onClick={handleMicClick}
              disabled={isLoading}
            >
              {isRecording ? (
                <Waves className="h-5 w-5 text-destructive" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
              <span className="sr-only">Use microphone</span>
            </Button>
            <Button
              type="submit"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2"
              disabled={!input.trim() || isLoading}
            >
              <Send className="h-5 w-5" />
              <span className="sr-only">{t.chatbotSend}</span>
            </Button>
          </div>
        </form>
      </CardFooter>
    </Card>
  );
}
