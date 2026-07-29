import Link from "next/link";
import type { Metadata } from "next";
import { Building2, ArrowLeft, Sparkles, Globe, Languages, Lock, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/branding/Footer";
import { BitsolBranding } from "@/components/branding/BitsolBranding";
import { BRANDING, brandName, brandUrl, brandTagline } from "@/lib/branding";

export const metadata: Metadata = {
  title: "About",
  description:
    "About the DC Office Sahiwal AI Citizen Facilitation Assistant — Powered by BITSOL Marketing (Private) Limited.",
};

const FEATURES = [
  {
    icon: Languages,
    title: "English, Urdu & Punjabi",
    desc: "Understands and replies in all three languages, and is tolerant of Roman Urdu, abbreviations and spelling mistakes.",
  },
  {
    icon: Sparkles,
    title: "Grounded in official content",
    desc: "Every answer is drawn from a knowledge base maintained by DC Office staff. The assistant will say when it does not have verified information rather than guess.",
  },
  {
    icon: Globe,
    title: "24/7 access",
    desc: "Citizens get instant guidance any time — on the web and on WhatsApp — reducing avoidable visits and counter queues.",
  },
  {
    icon: Lock,
    title: "Secure by design",
    desc: "Role-based access, audit logging, rate limiting and privacy-first data handling for all administrative functions.",
  },
];

const SAFEGUARDS = [
  "Never issues, drafts or simulates certificates, licences or official documents.",
  "Never provides legal advice — citizens are directed to a qualified lawyer or the relevant court.",
  "Never quotes a fee, timeline or contact number that is not in the official knowledge base.",
  "Never asks for passwords, OTPs or bank details.",
  "Always names the responsible department and recommends the official procedure.",
];

export default function AboutPage() {
  return (
    <main className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 glass">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Building2 className="size-5" />
            </span>
            <span className="text-sm font-bold">{BRANDING.product.shortName}</span>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-1.5">
              <ArrowLeft className="size-4" /> Home
            </Button>
          </Link>
        </div>
      </header>

      <section className="container max-w-3xl py-16">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          About the {BRANDING.product.name}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          An AI-powered citizen facilitation assistant for the{" "}
          {BRANDING.product.office}. It helps citizens find out what documents
          they need, how a procedure works, where to go and who to contact —
          before they travel to the office — improving response times and
          citizen satisfaction while reducing the load on staff.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <Card key={f.title} className="p-5">
              <span className="mb-3 inline-grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="size-5" />
              </span>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            </Card>
          ))}
        </div>

        <Card className="mt-10 p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <ShieldCheck className="size-5 text-primary" /> What the assistant will not do
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {SAFEGUARDS.map((s) => (
              <li key={s} className="flex gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="gov-gradient mt-10 border-0 p-8 text-white">
          <h2 className="text-xl font-bold">{BRANDING.product.subtitle}</h2>
          <p className="mt-2 text-white/80">{brandTagline}</p>
          <div className="mt-5">
            <p className="text-sm text-white/70">Powered by</p>
            <Link
              href={brandUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg font-bold text-white hover:text-accent"
            >
              {brandName}
            </Link>
          </div>
          <div className="mt-6">
            <Link href="/chat">
              <Button variant="accent" className="gap-2">
                <Sparkles className="size-4" /> Try the assistant
              </Button>
            </Link>
          </div>
        </Card>

        <div className="mt-10 flex justify-center">
          <BitsolBranding />
        </div>
      </section>

      <Footer />
    </main>
  );
}
