import type { Content } from "@thoadd/db/content";
import { tr, ui, type Lang } from "@/lib/i18n";
import { cvUrl, DownloadCv } from "./download-cv";
import { HeroName } from "./hero-name";
import { Rich } from "./rich";

// La copertina di Fornace: blocchi pieni di terracotta, oliva e rosa che sbordano
// a destra, il disco ocra, fili ogni 64 px. Solo qui i colori pieni.
function CoverBlocks() {
  const b = (i: number) => ({ "--i": i }) as React.CSSProperties;
  return (
    <div aria-hidden="true" className="cover-par pointer-events-none absolute inset-0">
      <div className="cover-lines hero-lines absolute inset-0" />
      <div className="cblock top-0 right-0 h-[58%] w-[34%] bg-terracotta max-md:h-[184px] max-md:w-[42%]" style={b(0)} />
      <div className="cblock top-[58%] right-[20%] h-[42%] w-[14%] bg-oliva max-md:top-[120px] max-md:right-[42%] max-md:h-[64px] max-md:w-[16%]" style={b(1)} />
      <div className="cblock from-left top-[58%] right-0 h-[18%] w-[20%] bg-terracotta-chiara max-md:hidden" style={b(2)} />
      <div
        className="cblock disc top-[12%] right-[5%] size-[clamp(56px,9vw,128px)] rounded-full bg-ocra max-md:top-[84px] max-md:right-[8%] max-md:size-16"
        style={b(3)}
      />
    </div>
  );
}

export function Hero({ content, lang }: { content: Content; lang: Lang }) {
  const t = ui[lang];
  const { profile: me, cv } = content;
  const [first, ...rest] = me.fullName.split(" ");
  const updated =
    cvUrl(cv, lang) && cv
      ? new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "it-IT", { month: "long", year: "numeric" }).format(new Date(cv.publishedAt))
      : null;

  const facts = [
    { label: t.base, value: me.city ? `${me.city}, Italia` : "Italia" },
    { label: t.languages, value: content.languages.map((l) => tr(l.name, lang)).join(" · ") },
    { label: "CV", value: updated ? t.cvMeta(updated) : t.cvMetaSoon },
  ].filter((f) => f.value);

  return (
    <section data-blocks aria-labelledby="hero-title" className="relative overflow-hidden border-b border-filo pt-[208px] md:pt-[clamp(128px,16vh,180px)] pb-16">
      <CoverBlocks />
      <div className="wrap relative">
        <p className="label m-0 mb-6 flex items-center gap-3 !text-terracotta">
          <span className="bead" aria-hidden="true" />
          Curriculum vitae · {me.city || "Torino"}
        </p>
        <HeroName first={first} last={rest.join(" ")} />

        <div className="mt-8 max-w-[600px] md:max-w-[56%]" data-reveal style={{ "--d": 3 } as React.CSSProperties}>
          <p className="quote m-0">
            <Rich text={tr(me.tagline, lang)} accentClass="not-italic text-inchiostro" />
          </p>
          <div className="stack-m mt-8 flex flex-wrap items-center gap-3">
            <DownloadCv cv={cv} lang={lang} label={t.downloadCvPdf} className="h-12 px-6 text-[15px]" />
            <a className="ghost h-12 px-6 text-[15px]" href="#contatti">
              {t.writeMe} <span aria-hidden="true" className="arrow">→</span>
            </a>
          </div>
        </div>

        <dl
          className="m-0 mt-14 grid max-w-[760px] grid-cols-2 border-t border-inchiostro md:grid-cols-4 md:max-w-[62%]"
          data-reveal
          style={{ "--d": 4 } as React.CSSProperties}
        >
          {facts.map((f, i) => (
            <div key={f.label} className={`flex flex-col gap-1 py-3 pr-4 ${i > 0 ? "md:border-l md:border-filo md:pl-4" : ""} max-md:border-b max-md:border-filo`}>
              <dt className="label">{f.label}</dt>
              <dd className="m-0 text-[16px] leading-snug">{f.value}</dd>
            </div>
          ))}
          {me.email && (
            <div className="flex flex-col gap-1 py-3 pr-4 md:border-l md:border-filo md:pl-4 max-md:border-b max-md:border-filo">
              <dt className="label">{t.contact}</dt>
              <dd className="m-0 text-[16px] leading-snug">
                <a href={`mailto:${me.email}`} className="plain">
                  {me.email}
                </a>
              </dd>
            </div>
          )}
        </dl>
      </div>
    </section>
  );
}
