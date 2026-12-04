import { Fragment } from "react";

// "Il mio *percorso*" → la parola tra asterischi nello stesso carattere, in terracotta (.accent).
export function Rich({ text, accentClass = "" }: { text: string; accentClass?: string }) {
  const parts = text.split(/\*([^*]+)\*/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <em key={i} className={`accent ${accentClass}`}>
            {part}
          </em>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
