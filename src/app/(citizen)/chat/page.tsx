import Link from "next/link";
import type { Metadata } from "next";
import { Building2, ArrowLeft } from "lucide-react";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { BitsolBranding } from "@/components/branding/BitsolBranding";
import { BRANDING } from "@/lib/branding";

export const metadata: Metadata = {
  title: "AI Assistant",
  description:
    "Chat with the DC Office Sahiwal AI Citizen Facilitation Assistant about certificates, land records, licensing, complaints, public welfare schemes and emergency contacts.",
};

export default function ChatPage() {
  return (
    <div className="gov-gradient flex min-h-dvh flex-col items-center justify-center p-0 sm:p-6">
      <div className="flex h-dvh w-full max-w-4xl flex-col overflow-hidden bg-card shadow-glow sm:h-[min(90dvh,900px)] sm:rounded-3xl">
        {/* Widget header */}
        <header className="flex items-center justify-between gap-3 border-b bg-card px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft">
              <Building2 className="size-5" />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold">{BRANDING.product.shortName}</span>
              <span className="text-[11px] text-muted-foreground">
                {BRANDING.product.office}
              </span>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-3.5" /> Home
          </Link>
        </header>

        {/* Chat */}
        <div className="min-h-0 flex-1">
          <ChatWindow />
        </div>

        {/* Chat widget footer — branding */}
        <div className="border-t bg-card px-4 py-2.5">
          <BitsolBranding className="justify-center" />
        </div>
      </div>
    </div>
  );
}
