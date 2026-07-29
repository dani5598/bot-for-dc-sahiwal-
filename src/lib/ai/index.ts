import { config } from "@/lib/config";
import type { AIProvider, ChatTurn } from "./types";
import { retrieveKnowledge } from "./knowledge";
import { buildSystemPrompt } from "./system-prompt";
import { createClaudeProvider } from "./providers/claude";
import { createOpenAIProvider } from "./providers/openai";
import { createGeminiProvider } from "./providers/gemini";
import type { Language } from "@/types";

export type { AIProvider, ChatTurn } from "./types";

/**
 * Resolve the configured AI provider. Selection is driven by AI_PROVIDER so the
 * district administration can move between Claude, an OpenAI-compatible API, a
 * locally hosted Ollama model, or Gemini without any code change.
 */
export function getProvider(): AIProvider {
  switch (config.ai.provider) {
    case "openai":
      return createOpenAIProvider(false);
    case "ollama":
      return createOpenAIProvider(true);
    case "gemini":
      return createGeminiProvider();
    case "claude":
    default:
      return createClaudeProvider();
  }
}

export interface ReplyOptions {
  language?: Language;
  channel?: "web" | "whatsapp";
}

/**
 * High-level helper: retrieve relevant knowledge for the latest citizen
 * message, build the grounded system prompt, and stream the reply as text.
 */
export async function* streamAssistantReply(
  messages: ChatTurn[],
  opts: ReplyOptions = {}
): AsyncGenerator<string, void, unknown> {
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const relevant = await retrieveKnowledge(lastUser?.content ?? "");
  const system = buildSystemPrompt(relevant, opts);
  const provider = getProvider();
  yield* provider.streamChat({ system, messages });
}

/** Non-streaming variant used by the WhatsApp webhook. */
export async function generateAssistantReply(
  messages: ChatTurn[],
  opts: ReplyOptions = {}
): Promise<string> {
  let out = "";
  for await (const chunk of streamAssistantReply(messages, opts)) out += chunk;
  return out;
}
