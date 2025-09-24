
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import {
  Bot,
  Leaf,
  Bug,
  Cloud,
  LineChart,
  Home,
  Contact,
  Banknote,
} from "lucide-react";
import { useLanguage } from "@/context/language-context";
import { getTranslation } from "@/lib/i18n";

export function AppNav() {
  const pathname = usePathname();
  const { language } = useLanguage();
  const t = getTranslation(language);

  const mainNav = [
    {
      href: "/",
      label: t.home,
      icon: Home,
    },
    {
      href: "/contact",
      label: t.contact,
      icon: Contact,
    },
  ];
  
  const toolNav = [
    {
      href: "/tools/chatbot",
      label: t.aiChatbot,
      icon: Bot,
    },
    {
      href: "/tools/soil-health",
      label: t.cropAdvisor,
      icon: Leaf,
    },
    {
      href: "/tools/pest-detection",
      label: t.pestDetection,
      icon: Bug,
    },
    {
      href: "/tools/weather",
      label: t.weatherAlerts,
      icon: Cloud,
    },
    {
      href: "/tools/market-prices",
      label: t.marketPrices,
      icon: LineChart,
    },
    {
      href: "/tools/schemes-and-loans",
      label: t.schemesAndLoans,
      icon: Banknote,
    },
  ];

  return (
    <div className="flex flex-col gap-2">
      <SidebarGroup>
        <SidebarMenu>
          {mainNav.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroup>

      <SidebarGroup>
        <SidebarGroupLabel>{t.tools}</SidebarGroupLabel>
        <SidebarMenu>
          {toolNav.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroup>
    </div>
  );
}
