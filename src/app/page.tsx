import Link from "next/link";
import { ArrowRight, Building2, MessagesSquare, ShieldCheck, Clock3, Languages, FileCheck2 } from "lucide-react";
import { SplashScreen } from "@/components/splash/SplashScreen";
import { Footer } from "@/components/branding/Footer";
import { BitsolBranding } from "@/components/branding/BitsolBranding";
import { LanguageSwitcher } from "@/components/language/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BRANDING } from "@/lib/branding";
import { SUGGESTED_TOPICS } from "@/data/suggested-questions";
import { EMERGENCY_CONTACTS } from "@/data/emergency-contacts";

const HIGHLIGHTS = [
  {
    icon: Clock3,
    title: "Available 24/7",
    desc: "Get guidance any time without visiting the office or waiting in a queue.",
  },
  {
    icon: Languages,
    title: "English · اردو · پنجابی",
    desc: "Ask in the language you are most comfortable with and switch at any time.",
  },
  {
    icon: FileCheck2,
    title: "Verified procedures",
    desc: "Answers come from the official DC Office knowledge base, not guesswork.",
  },
];

export default function HomePage() {
  return (
    <>
      <SplashScreen />

      <main className="flex min-h-dvh flex-col">
        {/* Header */}
        <header className="sticky top-0 z-40 glass">
          <div className="container flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft">
                <Building2 className="size-5" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-sm font-bold">{BRANDING.product.shortName}</span>
                <span className="text-[11px] text-muted-foreground">
                  {BRANDING.product.department}
                </span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <Link href="/login">
                <Button variant="ghost" size="sm">Sign in</Button>
              </Link>
              <Link href="/chat">
                <Button size="sm" className="gap-1.5">
                  Open Assistant <ArrowRight className="size-4" />
                </Button>
              </Link>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="gov-gradient relative overflow-hidden text-white">
          <div className="container grid gap-10 py-20 md:grid-cols-2 md:py-28">
            <div className="flex flex-col justify-center gap-6">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/20">
                <span className="size-2 animate-pulse rounded-full bg-accent" />
                {BRANDING.product.department}
              </span>
              <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">
                AI Citizen Facilitation<br />
                <span className="text-accent">Assistant</span>
              </h1>
              <p className="max-w-md text-white/80">
                {BRANDING.product.subtitle}. Ask about domicile, birth and death
                registration, land records, arms licences, complaints, office
                timings and emergency contacts — in English, Urdu or Punjabi.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/chat">
                  <Button variant="accent" size="lg" className="gap-2">
                    <MessagesSquare className="size-5" /> Chat with the Assistant
                  </Button>
                </Link>
                <Link href="/about">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/30 bg-white/5 text-white hover:bg-white/15 hover:text-white"
                  >
                    Learn more
                  </Button>
                </Link>
              </div>
            </div>

            {/* Preview card */}
            <div className="flex items-center justify-center">
              <Card className="glass w-full max-w-sm border-white/20 p-5 text-foreground">
                <div className="flex items-center gap-2 border-b pb-3">
                  <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <Building2 className="size-4" />
                  </span>
                  <span className="text-sm font-semibold">{BRANDING.product.shortName}</span>
                  <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-accent">
                    <span className="size-2 rounded-full bg-accent" /> online
                  </span>
                </div>
                <div className="space-y-3 py-4 text-sm">
                  <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3 py-2 text-primary-foreground">
                    How do I apply for a Domicile Certificate?
                  </p>
                  <p className="w-fit max-w-[90%] rounded-2xl rounded-bl-md bg-secondary px-3 py-2">
                    Visit the Revenue counter at DC Office Sahiwal with your CNIC,
                    proof of residence and photographs. Processing usually takes
                    7–15 working days…
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Quick service buttons */}
        <section className="container py-16 md:py-20">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">How can we help you?</h2>
            <p className="mt-3 text-muted-foreground">
              Pick a service to start a conversation with the assistant.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {SUGGESTED_TOPICS.map((topic) => (
              <Link
                key={topic.title}
                href={`/chat?q=${encodeURIComponent(topic.prompt)}`}
                className="group"
              >
                <Card className="animate-fade-in-up flex h-full items-start gap-3 p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-glow">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <topic.icon className="size-5" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm font-semibold">{topic.title}</span>
                    <span className="urdu text-xs text-muted-foreground">{topic.titleUr}</span>
                  </span>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* Highlights */}
        <section className="border-y bg-secondary/40 py-16">
          <div className="container grid gap-5 md:grid-cols-3">
            {HIGHLIGHTS.map((h) => (
              <Card key={h.title} className="p-6">
                <span className="mb-4 inline-grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
                  <h.icon className="size-6" />
                </span>
                <h3 className="text-lg font-semibold">{h.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{h.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Emergency strip */}
        <section className="container py-16">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight">Emergency contacts</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              In an emergency, call directly — do not wait for the assistant.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {EMERGENCY_CONTACTS.filter((c) => c.featured).map((c) => (
              <a key={c.name} href={`tel:${c.phone}`}>
                <Card className="flex h-full items-center gap-3 p-4 transition-colors hover:border-destructive/40">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-destructive/10 text-destructive">
                    <ShieldCheck className="size-5" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm font-semibold">{c.name}</span>
                    <span className="text-lg font-bold tabular-nums text-destructive">{c.phone}</span>
                  </span>
                </Card>
              </a>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-center gap-4 text-center">
            <Link href="/chat">
              <Button size="lg" className="gap-2">
                Get started <ArrowRight className="size-5" />
              </Button>
            </Link>
            <BitsolBranding />
          </div>
        </section>

        <Footer />
      </main>
    </>
  );
}
