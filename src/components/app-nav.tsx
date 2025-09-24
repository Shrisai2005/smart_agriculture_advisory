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

const mainNav = [
  {
    href: "/",
    label: "Home",
    icon: Home,
  },
  {
    href: "/contact",
    label: "Contact",
    icon: Contact,
  },
];

const toolNav = [
  {
    href: "/tools/chatbot",
    label: "AI Chatbot",
    icon: Bot,
  },
  {
    href: "/tools/soil-health",
    label: "Crop Advisor",
    icon: Leaf,
  },
  {
    href: "/tools/pest-detection",
    label: "Pest Detection",
    icon: Bug,
  },
  {
    href: "/tools/weather",
    label: "Weather Alerts",
    icon: Cloud,
  },
  {
    href: "/tools/market-prices",
    label: "Market Prices",
    icon: LineChart,
  },
  {
    href: "/tools/schemes-and-loans",
    label: "Schemes & Loans",
    icon: Banknote,
  },
];

export function AppNav() {
  const pathname = usePathname();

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
        <SidebarGroupLabel>Tools</SidebarGroupLabel>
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
