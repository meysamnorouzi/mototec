import type { CSSProperties } from "react";

/** Animates a headline in word by word. Words stay whole so Persian letters keep joining. */
export function SplitWords({ text, base = 0, wordClassName }: { text: string; base?: number; wordClassName?: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className="split" style={{ "--base": `${base}ms` } as CSSProperties} aria-label={text}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className={wordClassName} style={{ "--i": index } as CSSProperties} aria-hidden>
          {word}
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
