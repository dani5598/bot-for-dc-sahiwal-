"use client";

import { SUGGESTED_TOPICS } from "@/data/suggested-questions";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/lib/i18n/provider";

/** Empty-state suggestion grid shown before the first message. */
export function SuggestedQuestions({ onPick }: { onPick: (prompt: string) => void }) {
  const { t, lang, scriptClass } = useLanguage();

  return (
    <div className="mx-auto w-full max-w-2xl">
      <p className="mb-3 text-center text-sm font-medium text-muted-foreground">
        {t("chat.trySuggestion")}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {SUGGESTED_TOPICS.map((topic) => {
          const localised =
            lang === "ur" ? topic.titleUr : lang === "pa" ? topic.titlePa : topic.title;
          const secondary = lang === "en" ? topic.titleUr : topic.title;
          return (
            <button
              key={topic.title}
              type="button"
              onClick={() => onPick(topic.prompt)}
              className="text-start"
            >
              <Card className="animate-fade-in-up flex items-start gap-3 p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-glow">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <topic.icon className="size-5" />
                </span>
                <span className="flex flex-col">
                  <span className={`text-sm font-semibold ${lang === "en" ? "" : scriptClass}`}>
                    {localised}
                  </span>
                  <span
                    className={`text-xs text-muted-foreground ${lang === "en" ? "urdu" : ""}`}
                  >
                    {secondary}
                  </span>
                </span>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}
