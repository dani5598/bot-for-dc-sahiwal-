"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, RotateCcw } from "lucide-react";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { SuggestedQuestions } from "./SuggestedQuestions";
import { ChatInput } from "./ChatInput";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/language/LanguageSwitcher";
import { QUICK_REPLIES } from "@/data/suggested-questions";
import { shortId, isUrduScript } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/provider";
import { languageMeta } from "@/lib/i18n/dictionaries";
import type { ChatMessage, ChatStreamEvent } from "@/types";

const STORAGE_KEY = "dcs.chat.v1";

export function ChatWindow() {
  const { t, lang, scriptClass } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [voiceOut, setVoiceOut] = useState(false);
  const conversationRef = useRef<string>("");
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pendingPrefill = useRef<string | null>(null);

  // Restore history + conversation reference, and pick up a ?q= deep link from
  // the homepage quick buttons.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        conversationRef.current = parsed.reference ?? `CONV-${shortId(10)}`;
        setMessages(parsed.messages ?? []);
      } else {
        conversationRef.current = `CONV-${shortId(10)}`;
      }
    } catch {
      conversationRef.current = `CONV-${shortId(10)}`;
    }

    const q = new URLSearchParams(window.location.search).get("q");
    if (q) {
      pendingPrefill.current = q;
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  // Persist history.
  useEffect(() => {
    if (!conversationRef.current) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ reference: conversationRef.current, messages })
    );
  }, [messages]);

  // Auto-scroll to the newest message.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = isUrduScript(text) ? "ur-PK" : languageMeta(lang).speechLang;
      utter.rate = 1;
      window.speechSynthesis.speak(utter);
    },
    [lang]
  );

  const send = useCallback(
    async (text: string) => {
      if (streaming) return;
      const userMsg: ChatMessage = { id: shortId(12), role: "user", content: text };
      const assistantId = shortId(12);
      const history = [...messages, userMsg];

      setMessages([...history, { id: assistantId, role: "assistant", content: "" }]);
      setStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationRef: conversationRef.current,
            language: lang,
            messages: history.map((m) => ({ role: m.role, content: m.content })),
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error((await res.json().catch(() => null))?.error ?? "Request failed");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let full = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const payload = trimmed.slice(5).trim();
            if (!payload) continue;
            let event: ChatStreamEvent;
            try {
              event = JSON.parse(payload);
            } catch {
              continue;
            }
            if (event.type === "chunk") {
              full += event.text;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, content: full } : m))
              );
            } else if (event.type === "error") {
              full = event.message;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, content: full } : m))
              );
            }
          }
        }

        if (voiceOut && full) speak(full);
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: m.content || t("chat.connectionError") }
                : m
            )
          );
        }
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [messages, streaming, voiceOut, speak, lang, t]
  );

  // Fire the deep-linked question once send() is wired up.
  useEffect(() => {
    const q = pendingPrefill.current;
    if (q && conversationRef.current && !streaming) {
      pendingPrefill.current = null;
      void send(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [send]);

  function stop() {
    abortRef.current?.abort();
    setStreaming(false);
  }

  function reset() {
    stop();
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    conversationRef.current = `CONV-${shortId(10)}`;
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  }

  const isEmpty = messages.length === 0;
  const lastAssistantEmpty =
    streaming &&
    messages[messages.length - 1]?.role === "assistant" &&
    !messages[messages.length - 1]?.content;

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 border-b px-4 py-2.5">
        <div className="flex items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 text-accent">
            <span className="size-2 rounded-full bg-accent" /> {t("chat.online")}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <Button
            variant={voiceOut ? "accent" : "ghost"}
            size="sm"
            className="gap-1.5"
            onClick={() => {
              if (voiceOut && typeof window !== "undefined") window.speechSynthesis?.cancel();
              setVoiceOut((v) => !v);
            }}
            aria-pressed={voiceOut}
          >
            {voiceOut ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
            <span className="hidden sm:inline">{t("chat.voice")}</span>
          </Button>
          <Button variant="ghost" size="sm" className="gap-1.5" onClick={reset}>
            <RotateCcw className="size-4" />
            <span className="hidden sm:inline">{t("chat.newChat")}</span>
          </Button>
        </div>
      </div>

      {/* Transcript */}
      <div ref={scrollRef} className="scroll-slim flex-1 overflow-y-auto px-4 py-6">
        {isEmpty ? (
          <div className="flex h-full flex-col items-center justify-center gap-8">
            <div className="text-center">
              <h2 className={`text-2xl font-bold ${scriptClass}`}>{t("chat.greeting")}</h2>
            </div>
            <SuggestedQuestions onPick={send} />
          </div>
        ) : (
          <div className="mx-auto flex max-w-3xl flex-col gap-5">
            {messages.map((m) =>
              m.role === "assistant" && !m.content && lastAssistantEmpty ? (
                <div key={m.id} className="flex gap-3">
                  <span className="mt-1 size-8 shrink-0" />
                  <TypingIndicator />
                </div>
              ) : (
                <MessageBubble key={m.id} message={m} onSpeak={speak} />
              )
            )}
          </div>
        )}
      </div>

      {/* Quick replies + composer */}
      <div className="border-t bg-background/60 px-4 py-3">
        <div className="mx-auto max-w-3xl space-y-2.5">
          {!isEmpty && (
            <div className="flex flex-wrap gap-2">
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q.key}
                  type="button"
                  disabled={streaming}
                  onClick={() => send(q.prompt)}
                  className="rounded-full border bg-secondary px-3 py-1 text-xs text-secondary-foreground transition hover:border-primary/40 hover:bg-primary/10 disabled:opacity-50"
                >
                  {t(q.key)}
                </button>
              ))}
            </div>
          )}
          <ChatInput onSend={send} disabled={streaming} streaming={streaming} onStop={stop} />
          <p className="text-center text-[11px] text-muted-foreground">
            {t("chat.disclaimer")}
          </p>
        </div>
      </div>
    </div>
  );
}
