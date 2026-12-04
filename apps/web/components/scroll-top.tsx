"use client";

import { useEffect, useState } from "react";

// In basso a destra: compare dopo la prima schermata, sparisce quando si vede il footer.
// Un quadrato di carta con filo; la linea terracotta in basso cresce man mano che si scorre.
export function ScrollTop({ label }: { label: string }) {
  const [visible, setVisible] = useState(false);
  const [footerInView, setFooterInView] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? window.scrollY / max : 0);
        setVisible(window.scrollY > window.innerHeight * 0.8);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const footer = document.querySelector("footer");
    const observer = new IntersectionObserver(([e]) => setFooterInView(e.isIntersecting), { threshold: 0.05 });
    if (footer) observer.observe(footer);
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  const shown = visible && !footerInView;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
      onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
      className={`group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex size-12 items-center justify-center overflow-hidden rounded-[6px] border border-inchiostro bg-carta text-inchiostro transition-all duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:bg-inchiostro hover:text-carta md:right-8 md:bottom-8 ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5">
        <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
      </svg>
      <span aria-hidden="true" className="absolute bottom-0 left-0 h-[3px] bg-terracotta" style={{ width: `${progress * 100}%` }} />
    </button>
  );
}
