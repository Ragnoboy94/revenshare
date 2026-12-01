import type { ReactNode } from "react";
import { SiteChatWidget } from "@/components/SiteChatWidget";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      {children}
      <SiteFooter />
      <SiteChatWidget />
    </>
  );
}
