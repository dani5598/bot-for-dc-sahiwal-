import { ShieldCheck, User2, Volume2 } from "lucide-react";
import { cn, isUrduScript } from "@/lib/utils";
import type { ChatMessage } from "@/types";

/**
 * Renders a single chat message. Detects Urdu script to switch to RTL, and
 * applies a very small, safe text formatter (bold + bullet lines) so responses
 * read well without pulling in a full markdown renderer.
 */
export function MessageBubble({
  message,
  onSpeak,
}: {
  message: ChatMessage;
  onSpeak?: (text: string) => void;
}) {
  const isUser = message.role === "user";
  const rtl = isUrduScript(message.content);

  return (
    <div className={cn("flex w-full gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
      <span
        className={cn(
          "mt-1 grid size-8 shrink-0 place-items-center rounded-lg shadow-sm",
          isUser ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"
        )}
        aria-hidden
      >
        {isUser ? <User2 className="size-4" /> : <ShieldCheck className="size-4" />}
      </span>

      <div
        className={cn(
          "group relative max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm md:max-w-[75%]",
          isUser
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md bg-secondary text-secondary-foreground"
        )}
      >
        <div className={cn(rtl && "urdu")}>{renderContent(message.content)}</div>

        {!isUser && message.content && onSpeak && (
          <button
            type="button"
            onClick={() => onSpeak(message.content)}
            aria-label="Read this answer aloud"
            className="absolute -bottom-3 right-2 hidden rounded-full bg-background p-1.5 text-muted-foreground shadow ring-1 ring-border transition group-hover:block hover:text-primary"
          >
            <Volume2 className="size-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

/** Tiny formatter: paragraphs, bullet lines and **bold** — no HTML injection. */
function renderContent(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trimStart();
    const isBullet = /^([-*•]|\d+\.)\s+/.test(trimmed);
    const clean = trimmed.replace(/^([-*•]|\d+\.)\s+/, "");
    return (
      <p key={i} className={cn(isBullet ? "flex gap-2" : "", i > 0 && "mt-1.5")}>
        {isBullet && <span className="select-none text-accent">•</span>}
        <span>{formatInline(isBullet ? clean : line)}</span>
      </p>
    );
  });
}

function formatInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}
