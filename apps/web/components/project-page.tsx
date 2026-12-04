import Link from "next/link";
import type { Content } from "@thoadd/db/content";
import { localePath, tr, ui, type Lang } from "@/lib/i18n";
import { Markdown } from "@/lib/markdown";
import { ProjectArt, projectImage } from "./sections";
import { SiteShell } from "./site-shell";

const size = (bytes: number) => (bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`);

// Pagina di un progetto con l'intestazione di Fornace: riga col pallino ocra,
// titolo grande, sottotitolo corsivo, griglia di dati con i fili.
export function ProjectPage({ content, lang, slug }: { content: Content; lang: Lang; slug: string }) {
  const t = ui[lang];
  const index = content.projects.findIndex((p) => p.slug === slug);
  const p = content.projects[index];
  const prev = content.projects[index - 1];
  const next = content.projects[index + 1];
  const cover = projectImage(p);
  const gallery = p.gallery.filter((g) => g.url !== cover);
  const links = [...(p.url ? [{ label: p.url.replace(/^https?:\/\//, ""), url: p.url }] : []), ...(p.repoUrl ? [{ label: "Repository", url: p.repoUrl }] : []), ...p.links];
  const link = (s: string | null) => localePath(lang, s ? `/progetti/${s}` : "/");
  const facts = [
    { label: lang === "en" ? "Kind" : "Tipo", value: tr(p.kind, lang) },
    { label: t.technologies, value: p.technologies.join(" · ") },
    { label: lang === "en" ? "Year" : "Anno", value: p.year ? String(p.year) : null },
  ].filter((f) => f.value);
  const box = "rounded-[12px] border border-filo p-6";

  return (
    <SiteShell content={content} lang={lang}>
      <article className="pt-[clamp(104px,13vh,140px)]">
        <header className="wrap flex flex-col gap-5 pb-12">
          <Link href={`${localePath(lang, "/")}#progetti`} className="ui inline-flex min-h-11 w-fit items-center gap-2 text-[14px] text-inchiostro no-underline hover:text-terracotta">
            <span aria-hidden="true" className="arrow rotate-180">→</span> {t.backToProjects}
          </Link>
          <p className="label m-0 flex flex-wrap items-center gap-3 !text-terracotta" data-reveal>
            <span className="bead" aria-hidden="true" />
            {lang === "en" ? "Project" : "Progetto"} · {tr(p.kind, lang)}
            {p.year && <span className="ml-auto text-tenue">{p.year}</span>}
          </p>
          <h1 className="title-hero m-0 text-[clamp(52px,8vw,120px)]" data-reveal style={{ "--d": 1 } as React.CSSProperties}>
            {p.title}
          </h1>
          <p className="quote m-0 max-w-[760px] text-[clamp(19px,1.7vw,23px)]" data-reveal style={{ "--d": 2 } as React.CSSProperties}>
            {tr(p.summary, lang)}
          </p>
          {facts.length > 0 && (
            <dl className="m-0 mt-4 grid border-t border-inchiostro md:grid-cols-3" data-reveal style={{ "--d": 3 } as React.CSSProperties}>
              {facts.map((f, i) => (
                <div key={f.label} className={`flex flex-col gap-1 py-3 pr-4 max-md:border-b max-md:border-filo ${i > 0 ? "md:border-l md:border-filo md:pl-4" : ""}`}>
                  <dt className="label">{f.label}</dt>
                  <dd className="m-0">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </header>

        <figure className="wrap m-0" data-reveal>
          <div className="overflow-hidden rounded-[12px]">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} alt={p.gallery.find((g) => g.url === cover)?.alt ?? ""} className="block aspect-[16/9] w-full object-cover" />
            ) : (
              <ProjectArt index={index} className="aspect-[16/9]" />
            )}
          </div>
          {p.gallery.find((g) => g.url === cover)?.alt && <figcaption className="caption mt-3">{p.gallery.find((g) => g.url === cover)?.alt}</figcaption>}
        </figure>

        <div className="wrap g12 gap-y-12 py-[clamp(56px,7vw,96px)]">
          <div className="c1-7 max-w-[720px] text-[clamp(17px,1.3vw,19px)] leading-[1.7] [&_h2]:font-[family-name:var(--font-display)] [&_h2]:text-[clamp(26px,2.2vw,32px)] [&_h2]:font-bold [&_h2]:tracking-[-0.03em] [&_h3]:font-[family-name:var(--font-display)] [&_h3]:font-bold" data-reveal>
            {p.body ? <Markdown text={tr(p.body, lang)} /> : <p className="m-0">{tr(p.summary, lang)}</p>}
          </div>

          <aside className="c9-12 flex flex-col gap-6 self-start md:sticky md:top-24" data-reveal style={{ "--d": 1 } as React.CSSProperties}>
            {links.length > 0 && (
              <div className={box}>
                <p className="label m-0 mb-2 !text-terracotta">{t.projectLinks}</p>
                <ul className="m-0 list-none p-0">
                  {links.map((l) => (
                    <li key={l.url} className="border-b border-filo last:border-0">
                      <a href={l.url} target="_blank" rel="noopener" className="ui flex min-h-12 items-center justify-between gap-4 text-[15px] text-inchiostro no-underline hover:text-terracotta">
                        <span className="truncate">{l.label}</span>
                        <span aria-hidden="true" className="arrow">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {p.attachments.length > 0 && (
              <div className={box}>
                <p className="label m-0 mb-2 !text-terracotta">{t.attachments}</p>
                <ul className="m-0 list-none p-0">
                  {p.attachments.map((f) => (
                    <li key={f.url} className="border-b border-filo last:border-0">
                      <a href={f.url} download={f.name} className="ui flex min-h-12 items-center justify-between gap-4 text-[15px] text-inchiostro no-underline hover:text-terracotta">
                        <span className="truncate">{f.name}</span>
                        <span className="caption flex-none">
                          {t.download} · {size(f.size)}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>

        {gallery.length > 0 && (
          <section aria-label={t.gallery} className="wrap pb-[clamp(56px,7vw,96px)]">
            <p className="label m-0 mb-4" data-reveal>
              {t.gallery}
            </p>
            <div className="grid gap-6 md:grid-cols-2">
              {gallery.map((g, i) => (
                <figure key={g.url} className={`m-0 ${i % 3 === 0 ? "md:col-span-2" : ""}`} data-reveal style={{ "--d": i % 2 } as React.CSSProperties}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.url} alt={g.alt ?? ""} loading="lazy" className={`block w-full rounded-[12px] object-cover ${i % 3 === 0 ? "aspect-[16/9]" : "aspect-[4/3]"}`} />
                  {g.alt && (
                    <figcaption className="caption mt-3">
                      Fig. {i + 2} — {g.alt}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        <nav aria-label={t.allProjects} className="border-t border-filo">
          <div className="wrap grid md:grid-cols-2">
            {prev ? (
              <Link href={link(prev.slug)} className="row flex flex-col gap-1 py-10 text-inchiostro no-underline hover:text-inchiostro md:pr-6">
                <span className="label">← {t.prevProject}</span>
                <span className="display text-[clamp(32px,4vw,56px)] leading-none tracking-[-0.04em]">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={link(next.slug)} className="row flex flex-col items-end gap-1 py-10 text-right text-inchiostro no-underline hover:text-inchiostro max-md:border-t max-md:border-filo md:border-l md:border-filo md:pl-6">
                <span className="label">{t.nextProject} →</span>
                <span className="display text-[clamp(32px,4vw,56px)] leading-none tracking-[-0.04em]">{next.title}</span>
              </Link>
            )}
          </div>
        </nav>
      </article>
    </SiteShell>
  );
}
