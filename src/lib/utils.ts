import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shortId(length = 8): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < length; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

/** Generate a support ticket id, e.g. "DCO-7F3K2Q9A". */
export function generateTicketId(): string {
  return `DCO-${shortId(8)}`;
}

export function isUrduScript(text: string): boolean {
  return /[؀-ۿ]/.test(text);
}

export function isPunjabiScript(text: string): boolean {
  return /[\u0A00-\u0A7F]/.test(text);
}

export function detectLanguage(text: string): "en" | "ur" | "pa" {
  if (isPunjabiScript(text)) return "pa";
  if (isUrduScript(text)) return "ur";
  return "en";
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}
