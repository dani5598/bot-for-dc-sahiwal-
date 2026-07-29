import Link from "next/link";
import { BRANDING, brandTagline } from "@/lib/branding";
import { BitsolBranding } from "./BitsolBranding";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t bg-secondary/40">
      <div className="container flex flex-col items-center gap-4 py-8 md:flex-row md:justify-between">
        <div className="text-center md:text-start">
          <p className="text-sm font-semibold text-foreground">
            {BRANDING.product.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {BRANDING.product.office} · © {year}
          </p>
        </div>

        <nav className="flex items-center gap-5 text-xs text-muted-foreground">
          <Link href="/about" className="hover:text-primary">About</Link>
          <Link href="/chat" className="hover:text-primary">Assistant</Link>
          <Link href="/login" className="hover:text-primary">Sign in</Link>
        </nav>

        <div className="text-center md:text-end">
          <BitsolBranding className="justify-center md:justify-end" />
          <p className="mt-1 text-[11px] text-muted-foreground/80">{brandTagline}</p>
        </div>
      </div>
    </footer>
  );
}
