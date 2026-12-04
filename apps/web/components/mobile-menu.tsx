"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Item = { href: string; label: string; active?: boolean };

// Menu del telefono a tutto schermo: un foglio d'inchiostro scende sotto la barra,
// le voci numerate salgono una alla volta, le due linee diventano una X.
export function MobileMenu({
  items,
  openLabel,
  closeLabel,
  footer,
}: {
  items: Item[];
  openLabel: string;
  closeLabel: string;
  footer?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="only-m">
      <button
        ref={button}
        type="button"
        aria-label={open ? closeLabel : openLabel}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((v) => !v)}
        className="relative grid size-11 place-items-center rounded-[6px] border border-filo text-inchiostro"
      >
        <span aria-hidden="true" className="relative block h-2.5 w-[18px]">
          <span className={`absolute left-0 h-[1.5px] w-[18px] bg-current transition-all duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] ${open ? "top-[4.25px] rotate-45" : "top-0"}`} />
          <span className={`absolute left-0 h-[1.5px] w-[18px] bg-current transition-all duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] ${open ? "top-[4.25px] -rotate-45" : "top-[8.5px]"}`} />
        </span>
      </button>

      {mounted &&
        createPortal(
          <div
            ref={panel}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={openLabel}
            data-open={open ? "" : undefined}
            inert={!open}
            className="mobile-menu fixed inset-x-0 top-16 bottom-0 z-[35] flex flex-col overflow-x-hidden overflow-y-auto px-5 pt-4"
          >
            <nav aria-label={openLabel}>
              <ol className="m-0 flex list-none flex-col p-0">
                {items.map((item, i) => (
                  <li key={item.href} className="mm-item border-b border-[#4a3d33]" style={{ "--i": i } as React.CSSProperties}>
                    <a
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={item.active ? "true" : undefined}
                      className="group flex min-h-[72px] items-baseline gap-4 py-3 text-[#f7f1e6] no-underline hover:text-[#f7f1e6]"
                    >
                      <span className="display w-7 flex-none text-[16px] text-[#e48a62] tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      <span className="display flex-1 text-[clamp(36px,11vw,48px)] leading-[1.05] font-bold tracking-[-0.035em] group-aria-[current=true]:text-[#e48a62]">
                        {item.label}
                      </span>
                      <span aria-hidden="true" className="arrow self-center text-[22px] text-[#bba892]">
                        →
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            {footer && (
              <div className="mm-item ui mt-8 flex gap-3 pb-6" style={{ "--i": items.length } as React.CSSProperties}>
                {footer}
              </div>
            )}
            <p
              aria-hidden="true"
              className="mm-item display pointer-events-none -mx-5 mt-auto mb-[-0.2em] text-center text-[30vw] leading-none tracking-[-0.06em] whitespace-nowrap text-[#f7f1e6]"
              style={{ "--i": items.length + 1 } as React.CSSProperties}
            >
              thoadd<span className="text-[#e48a62]">.</span>
            </p>
          </div>,
          document.body,
        )}
    </div>
  );
}
