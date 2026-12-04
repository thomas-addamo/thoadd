import type { Content } from "@thoadd/db/content";
import { legal } from "@/lib/legal";
import type { Lang } from "@/lib/i18n";
import { Rich } from "./rich";
import { SiteShell } from "./site-shell";

// Copyright e privacy: intestazione di Fornace e paragrafi numerati come capitoli.
export function LegalPage({ content, lang, kind }: { content: Content; lang: Lang; kind: "copyright" | "privacy" }) {
  const doc = legal(kind, lang, { name: content.profile.fullName, email: content.profile.email ?? "info@thoadd.com" });
  return (
    <SiteShell content={content} lang={lang}>
      <article className="wrap pt-[clamp(120px,15vh,168px)] pb-[clamp(64px,8vw,112px)]">
        <header className="flex flex-col gap-5 border-b border-inchiostro pb-10">
          <p className="label m-0 flex items-center gap-3 !text-terracotta" data-reveal>
            <span className="bead" aria-hidden="true" />
            thoadd · {kind === "copyright" ? "Copyright" : "Privacy"}
            <span className="ml-auto text-tenue">{doc.updated}</span>
          </p>
          <h1 className="title-hero m-0 text-[clamp(48px,7vw,104px)]" data-reveal style={{ "--d": 1 } as React.CSSProperties}>
            <Rich text={doc.title} />
          </h1>
          <p className="quote m-0 max-w-[760px] text-[clamp(19px,1.6vw,22px)]" data-reveal style={{ "--d": 2 } as React.CSSProperties}>
            {doc.intro}
          </p>
        </header>
        <div className="max-w-[880px]">
          {doc.sections.map((s, i) => (
            <section key={s.h} className="grid gap-x-8 gap-y-3 border-b border-filo py-10 md:grid-cols-[96px_minmax(0,1fr)]" data-reveal style={{ "--d": i % 3 } as React.CSSProperties}>
              <span className="num text-[40px]" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="title-m m-0">{s.h}</h2>
                {s.p.map((p, k) => (
                  <p key={k} className="mt-3 mb-0">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </SiteShell>
  );
}
