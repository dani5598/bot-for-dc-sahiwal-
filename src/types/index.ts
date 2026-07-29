/** Shared domain types used by both client and server code. */

export type { Language } from "@/lib/i18n/dictionaries";
export { LANGUAGES, DEFAULT_LANGUAGE } from "@/lib/i18n/dictionaries";

import type { Language } from "@/lib/i18n/dictionaries";

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt?: string;
}

export interface QuickReply {
  label: string;
  value?: string;
}

export interface KnowledgeEntry {
  id: string;
  category: string;
  question: string;
  answer: string;
  keywords: string[];
  language?: Language;
}

export type ChatStreamEvent =
  | { type: "chunk"; text: string }
  | { type: "done"; ticketId?: string }
  | { type: "error"; message: string };

export interface ServiceCategory {
  id: string;
  title: string;
  titleUr?: string;
  titlePa?: string;
  icon: string;
  description: string;
}

/** Roles used by the admin dashboard, mirroring the Prisma `Role` enum. */
export type AppRole = "CITIZEN" | "EDITOR" | "OPERATOR" | "ADMIN" | "SUPER_ADMIN";

export interface SessionUser {
  id: string;
  name: string;
  role: AppRole;
}

/** Shape returned by the analytics endpoint. */
export interface AnalyticsSummary {
  range: { from: string; to: string };
  totals: {
    conversations: number;
    messages: number;
    citizens: number;
    complaints: number;
    serviceRequests: number;
    whatsappMessages: number;
  };
  activeUsers: number;
  avgResponseMs: number;
  satisfaction: { average: number; responses: number };
  languageUsage: { language: Language; count: number }[];
  topServices: { label: string; count: number }[];
  topQuestions: { label: string; count: number }[];
  daily: {
    date: string;
    conversations: number;
    messages: number;
    visitors: number;
  }[];
}
