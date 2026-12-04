import { DOT_OFFSET, DOT_PATH, TA_PATH, THOADD_PATH, WORD_WIDTH } from "./logo-paths";

type MarkProps = {
  size?: number;
  className?: string;
  title?: string;
  /** Il disco ocra: si toglie sotto i 24 px, dove diventa una macchia. */
  dot?: boolean;
};

// Il simbolo (B): un mattone di terracotta, "ta" ritagliato in carta, il disco ocra in alto.
export function Mark({ size = 32, className, title, dot = size >= 24 }: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <rect width="64" height="64" rx={size <= 20 ? 6 : 4.5} fill="var(--color-terracotta, #a84a28)" />
      {dot && <circle cx="52.8" cy="11.2" r="4.7" fill="var(--color-ocra, #b8862a)" />}
      <path fill="var(--color-su-terracotta, #f7f1e6)" transform="translate(6.1 58.3) scale(0.0407)" d={TA_PATH} />
    </svg>
  );
}

// Il nome (A): "thoadd" in inchiostro (colore del testo) e il punto in terracotta.
export function Wordmark({ height = 24, className, title }: { height?: number; className?: string; title?: string }) {
  // 1000 unità di em: il nome sta tra -720 (ascendenti) e 14 (sotto la linea).
  const h = 760;
  return (
    <svg
      height={height}
      width={(height * WORD_WIDTH) / h}
      viewBox={`0 -730 ${WORD_WIDTH} ${h}`}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path fill="currentColor" d={THOADD_PATH} />
      <path fill="var(--color-terracotta, #a84a28)" transform={`translate(${DOT_OFFSET} 0)`} d={DOT_PATH} />
    </svg>
  );
}

/** Nome storico: il pannello e altre parti importano ancora Monogram. */
export const Monogram = Mark;
