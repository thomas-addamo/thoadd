"use client";

import { useEffect, useRef } from "react";

// Il nome dell'hero: a fine apertura i blocchi della copertina si posano
// e le due righe del nome salgono da sotto il filo.
export function HeroName({ first, last }: { first: string; last: string }) {
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const section = title.current?.closest("section");
    if (!section) return;
    const show = () => section.setAttribute("data-in", "");
    window.addEventListener("intro-done", show, { once: true });
    // Senza apertura (pagine di anteprima) o se qualcosa va storto, parte comunque.
    const fallback = setTimeout(show, document.querySelector(".intro") ? 2600 : 60);
    return () => {
      clearTimeout(fallback);
      window.removeEventListener("intro-done", show);
    };
  }, []);

  return (
    <h1 ref={title} id="hero-title" className="title-hero m-0" aria-label={`${first} ${last}`}>
      <span aria-hidden="true">
        <span className="hero-line">
          <span style={{ "--i": 0 } as React.CSSProperties}>{first}</span>
        </span>
        <span className="hero-line">
          <span style={{ "--i": 1 } as React.CSSProperties}>{last}</span>
        </span>
      </span>
    </h1>
  );
}
