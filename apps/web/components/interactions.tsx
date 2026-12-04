"use client";

import { useEffect } from "react";

// Fornace è calma: l'unica interazione automatica è l'entrata allo scroll (data-reveal).
// Il resto (righe, schede, pulsanti) è solo CSS al passaggio del mouse.
export function Interactions() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-in", "");
          observer.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return null;
}
