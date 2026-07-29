import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BRANDING } from "@/lib/branding";
import { LanguageProvider } from "@/lib/i18n/provider";

export const metadata: Metadata = {
  title: {
    default: `${BRANDING.product.name} · ${BRANDING.product.department}`,
    template: `%s · ${BRANDING.product.shortName}`,
  },
  description:
    "Citizen facilitation services from the Deputy Commissioner Office Sahiwal, 24/7 — domicile, birth and death registration, marriage registration, land records, revenue services, arms licence guidance, complaints, public notices and emergency contacts.",
  applicationName: BRANDING.product.name,
  authors: [{ name: BRANDING.developer.name, url: BRANDING.developer.url }],
  keywords: [
    "Deputy Commissioner Office Sahiwal",
    "District Administration Sahiwal",
    "domicile certificate",
    "birth certificate",
    "land record",
    "arms licence",
    "citizen facilitation",
    "AI assistant",
  ],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  openGraph: {
    title: BRANDING.product.name,
    description: BRANDING.product.subtitle,
    siteName: BRANDING.product.name,
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: BRANDING.theme.primary,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh font-sans">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
