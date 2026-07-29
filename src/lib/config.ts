/**
 * Server-side runtime configuration. Reads and validates environment variables
 * once, and exposes a typed `config` object to the rest of the app.
 *
 * Import this only from server code (route handlers, server components, lib).
 */
import { z } from "zod";

const bool = (def: boolean) =>
  z
    .string()
    .optional()
    .transform((v) => (v == null ? def : /^(1|true|yes|on)$/i.test(v)));

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_NAME: z.string().default("DC Office Sahiwal AI Assistant"),
  APP_URL: z.string().default("http://localhost:3000"),

  DATABASE_URL: z.string().optional(),
  REDIS_URL: z.string().optional(),

  JWT_SECRET: z.string().default("dev-insecure-secret-change-me"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  BCRYPT_ROUNDS: z.coerce.number().int().min(8).max(15).default(12),

  AI_PROVIDER: z.enum(["claude", "openai", "ollama", "gemini"]).default("claude"),
  AI_MODEL: z.string().default("claude-opus-4-8"),
  AI_MAX_TOKENS: z.coerce.number().int().positive().default(1024),
  AI_THINKING: bool(false),

  ANTHROPIC_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_BASE_URL: z.string().default("https://api.openai.com/v1"),
  GEMINI_API_KEY: z.string().optional(),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  // Surface a clear message rather than a cryptic runtime failure later.
  console.error(
    "Invalid environment configuration:",
    parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`)
  );
  throw new Error("Invalid environment configuration. See logs above.");
}

export const config = {
  env: parsed.data.NODE_ENV,
  isProd: parsed.data.NODE_ENV === "production",
  appName: parsed.data.APP_NAME,
  appUrl: parsed.data.APP_URL,

  databaseUrl: parsed.data.DATABASE_URL,
  redisUrl: parsed.data.REDIS_URL,

  jwt: {
    secret: parsed.data.JWT_SECRET,
    expiresIn: parsed.data.JWT_EXPIRES_IN,
  },
  bcryptRounds: parsed.data.BCRYPT_ROUNDS,

  ai: {
    provider: parsed.data.AI_PROVIDER,
    model: parsed.data.AI_MODEL,
    maxTokens: parsed.data.AI_MAX_TOKENS,
    thinking: parsed.data.AI_THINKING,
    anthropicApiKey: parsed.data.ANTHROPIC_API_KEY,
    openaiApiKey: parsed.data.OPENAI_API_KEY,
    openaiBaseUrl: parsed.data.OPENAI_BASE_URL,
    geminiApiKey: parsed.data.GEMINI_API_KEY,
  },
} as const;

export type AppConfig = typeof config;
