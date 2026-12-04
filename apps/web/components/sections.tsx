import Link from "next/link";
import type { Content } from "@thoadd/db/content";
import { localePath, tr, ui, type Lang } from "@/lib/i18n";
import { ProtectedPhoto } from "./protected-photo";
import { Rich } from "./rich";

type Props = { content: Content; lang: Lang };

// "02 — Percorso" → numero del capitolo in terracotta e titolo.
function split(label: string) {
  const m = label.match(/^(\d+)\s*—\s*(.+)$/);
  return m ? { n: m[1], name: m[2] } : { n: null, name: label };
}

// Colonna sinistra di ogni capitolo: numero, titolo, nota.
function Chapter({ label, title, note, id, children }: { label: string; title: string; note?: string; id: string; children?: React.ReactNode }) {
  const { n } = split(label);
  return (
    <div className="c1-4 flex flex-col gap-3" data-reveal>
      {n && (
        <span className="num-mask" aria-hidden="true">
          <span className="num">{n}</span>
          <span className="rule-grow" />
        </span>
      )}
      <h2 id={id} className="title-l m-0">
        <Rich text={title} />
      </h2>
      {note && <p className="quote m-0 max-w-[340px] text-[17px]">{note}</p>}
      {children}
    </div>
  );
}

const section = "wrap border-b border-filo py-[clamp(64px,8vw,112px)]";

export function Profile({ content, lang, photoSrc }: Props & { photoSrc: string }) {
  const t = ui[lang];
  const me = content.profile;
  const facts = [
    { label: t.currentRole, value: me.currentRole },
    { label: t.focus, value: tr(me.focus, lang) },
    { label: t.seeking, value: tr(me.seeking, lang) },
  ].filter((f) => f.value);

  return (
    <section id="profilo" aria-labelledby="profilo-title" className={`${section} g12 gap-y-10`}>
      <Chapter id="profilo-title" label={t.profileLabel} title={split(t.profileLabel).name}>
        {me.photoUrl ? (
          <ProtectedPhoto src={photoSrc} alt={me.fullName} className="mt-6 aspect-[4/5] w-full max-w-[300px] rounded-[12px]" />
        ) : (
          <div aria-hidden="true" className="relative mt-6 aspect-[4/5] w-full max-w-[300px] overflow-hidden rounded-[12px] bg-carta-scura">
            <div className="absolute top-0 right-0 h-2/5 w-2/5 bg-terracotta-chiara" />
            <p className="caption absolute bottom-4 left-4 m-0">{t.portraitHint}</p>
          </div>
        )}
      </Chapter>
      <div className="c5-12 flex flex-col gap-6" data-reveal style={{ "--d": 1 } as React.CSSProperties}>
        {me.headline && (
          <p className="lead m-0">
            <Rich text={tr(me.headline, lang)} />
          </p>
        )}
        <p className="m-0 max-w-[680px] text-[clamp(17px,1.3vw,19px)] leading-[1.65]">{tr(me.bio, lang)}</p>
        {me.bioPersonal && <p className="quote m-0 max-w-[680px] border-t border-filo pt-6">{tr(me.bioPersonal, lang)}</p>}
        {facts.length > 0 && (
          <dl className="m-0 mt-4 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] border-t border-inchiostro">
            {facts.map((f, i) => (
              <div key={f.label} className={`flex flex-col gap-1 py-3 pr-4 ${i > 0 ? "md:border-l md:border-filo md:pl-4" : ""}`}>
                <dt className="label">{f.label}</dt>
                <dd className="m-0">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}

const year = (d: string | null) => (d ? d.slice(0, 4) : null);

export function Journey({ content, lang }: Props) {
  const t = ui[lang];
  if (content.experiences.length === 0) return null;
  return (
    <section id="percorso" aria-labelledby="percorso-title" className={`${section} g12 gap-y-10`}>
      <Chapter id="percorso-title" label={t.expLabel} title={t.expTitle} note={t.expNote} />
      <ol className="c5-12 m-0 list-none border-t border-inchiostro p-0">
        {content.experiences.map((e, i) => {
          const from = year(e.startDate);
          const to = year(e.endDate);
          const range = !from ? null : !to ? `${from} — ${t.now}` : from === to ? from : `${from} — ${to}`;
          const meta = [e.company, range, e.city, tr(e.employmentType, lang)].filter(Boolean).join(" · ");
          return (
            <li
              key={e.id}
              data-reveal
              style={{ "--d": i } as React.CSSProperties}
              className="row slide grid gap-x-6 gap-y-2 border-b border-filo py-5 md:grid-cols-[140px_minmax(0,1fr)] md:px-3"
            >
              <span className="label pt-1.5 !text-terracotta">{t.kinds[e.kind] ?? e.kind}</span>
              <div className="flex flex-col gap-1">
                <h3 className="title-m m-0">{tr(e.role, lang)}</h3>
                {meta && <p className="caption m-0">{meta}</p>}
                {e.description && <p className="m-0 mt-1">{tr(e.description, lang)}</p>}
                {e.technologies.length > 0 && <p className="caption m-0 mt-1">{e.technologies.join(" · ")}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// Finché un progetto non ha immagini: una composizione di blocchi pieni, diversa per ognuno.
const arts = [
  { bg: "bg-oliva", a: "top-[14%] left-[10%] right-[10%] bottom-0 rounded-t-[6px] bg-carta", b: "top-[26%] left-[16%] h-2 w-2/5 bg-carta-scura", c: "top-[6%] right-[5%] size-10 rounded-full bg-ocra" },
  { bg: "bg-inchiostro", a: "top-0 inset-x-0 h-7 bg-carta-scura", b: "top-[22%] right-[6%] w-[46%] h-[60%] rounded-[6px] bg-carta", c: "bottom-[10%] left-[8%] size-14 rounded-full bg-terracotta" },
  { bg: "bg-terracotta", a: "top-0 left-0 h-3/5 w-2/5 bg-terracotta-chiara", b: "bottom-0 right-[18%] h-1/2 w-1/5 bg-oliva", c: "top-[14%] right-[10%] size-16 rounded-full bg-ocra" },
];

export function ProjectArt({ index, className = "" }: { index: number; className?: string }) {
  const art = arts[index % arts.length];
  return (
    <div aria-hidden="true" className={`relative overflow-hidden ${art.bg} ${className}`}>
      <div className={`absolute ${art.a}`} />
      <div className={`absolute ${art.b}`} />
      <div className={`absolute ${art.c}`} />
    </div>
  );
}

export const projectImage = (p: Content["projects"][number]) => p.imageUrl ?? p.gallery[0]?.url ?? null;

export function Projects({ content, lang }: Props) {
  const t = ui[lang];
  if (content.projects.length === 0) return null;
  const href = (slug: string | null) => (slug ? localePath(lang, `/progetti/${slug}`) : null);
  const featured = content.projects.slice(0, 3);
  const { n } = split(t.projLabel);

  return (
    <section id="progetti" aria-labelledby="prog-title" className={section}>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3" data-reveal>
        <span className="num-mask" aria-hidden="true">
          <span className="num">{n}</span>
          <span className="rule-grow" />
        </span>
        <h2 id="prog-title" className="title-l m-0">
          <Rich text={t.projTitle} />
        </h2>
        <p className="quote m-0 text-[17px] md:ml-auto md:max-w-[420px] md:text-right">{t.projNote}</p>
      </div>

      {/* Raggi annidati: scheda 12 con 8 di margine → immagine con raggio 6. */}
      <div className={`mt-10 grid gap-6 ${featured.length > 1 ? "md:grid-cols-2" : ""} ${featured.length > 2 ? "lg:grid-cols-3" : ""}`}>
        {featured.map((p, i) => {
          const link = href(p.slug);
          const image = projectImage(p);
          const card = (
            <>
              <div className="overflow-hidden rounded-[6px]">
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image} alt="" className="card-art block aspect-[16/10] w-full object-cover" />
                ) : (
                  <ProjectArt index={i} className="card-art aspect-[16/10]" />
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2 px-4 pt-5 pb-4">
                <p className="label m-0 !text-terracotta">{[tr(p.kind, lang), p.year].filter(Boolean).join(" · ")}</p>
                <h3 className="display m-0 text-[clamp(28px,2.4vw,34px)] leading-[1.08] font-bold">{p.title}</h3>
                <p className="m-0 text-tenue">{tr(p.summary, lang)}</p>
                {link && (
                  <span className="ui mt-auto inline-flex min-h-11 items-center gap-2 pt-2 text-[14px] font-semibold text-terracotta">
                    {t.readCase} <span aria-hidden="true" className="arrow">→</span>
                  </span>
                )}
              </div>
            </>
          );
          const cls = "card flex flex-col bg-carta p-2 text-inchiostro no-underline hover:text-inchiostro";
          return link ? (
            <Link key={p.id} href={link} className={cls} data-reveal style={{ "--d": i } as React.CSSProperties}>
              {card}
            </Link>
          ) : (
            <article key={p.id} className={cls} data-reveal style={{ "--d": i } as React.CSSProperties}>
              {card}
            </article>
          );
        })}
      </div>

      <div className="mt-16" data-reveal>
        <p className="label m-0 mb-3">
          {t.allProjects} · {content.projects.length}
        </p>
        <ol className="m-0 list-none border-t border-inchiostro p-0">
          {content.projects.map((p) => {
            const link = href(p.slug);
            const inner = (
              <>
                <span className="display text-[18px] font-bold text-terracotta tabular-nums">{p.year ?? "—"}</span>
                <span className="min-w-0">
                  <span className="title-m block">{p.title}</span>
                  <span className="caption mt-0.5 block text-pretty">{[tr(p.kind, lang), ...p.technologies].filter(Boolean).join(" · ")}</span>
                </span>
                {link && (
                  <span className="ui hidden items-center gap-2 text-[14px] font-semibold text-terracotta md:inline-flex">
                    {t.readCase} <span aria-hidden="true" className="arrow">→</span>
                  </span>
                )}
              </>
            );
            const cls =
              "row grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-4 py-5 text-inchiostro no-underline hover:text-inchiostro md:grid-cols-[4rem_minmax(0,1fr)_auto] md:items-center md:gap-x-8 md:px-3";
            return (
              <li key={p.id} className="border-b border-filo">
                {link ? (
                  <Link href={link} className={cls}>
                    {inner}
                  </Link>
                ) : (
                  <div className={cls}>{inner}</div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// Tre livelli, una sola scala: la barra si riempie e si scalda.
const bar = ["", "w-2/5 bg-[color-mix(in_srgb,var(--color-terracotta)_40%,transparent)]", "w-3/4 bg-terracotta", "w-full bg-terracotta"];

export function Skills({ content, lang }: Props) {
  const t = ui[lang];
  if (content.skills.length === 0) return null;
  const used = [...new Set(content.skills.map((s) => s.level || 2))].sort((a, b) => b - a);
  return (
    <section id="competenze" aria-labelledby="comp-title" className={`${section} g12 gap-y-10`}>
      <Chapter id="comp-title" label={t.skillsLabel} title={t.skillsTitle}>
        <ul className="caption m-0 mt-3 flex list-none flex-col gap-2 p-0">
          {used.map((level) => (
            <li key={level} className="flex items-center gap-3">
              <span aria-hidden="true" className="relative h-2 w-8 overflow-hidden rounded-[2px] bg-carta-scura">
                <span className={`fill absolute inset-y-0 left-0 ${bar[level]}`} />
              </span>
              {t.levels[level - 1]}
            </li>
          ))}
        </ul>
      </Chapter>
      <ul className="c5-12 m-0 grid list-none grid-cols-2 gap-x-6 self-start border-t border-inchiostro p-0 md:grid-cols-3">
        {content.skills.map((s, i) => (
          <li key={s.id} data-reveal style={{ "--d": i % 6 } as React.CSSProperties} className="flex flex-col gap-2.5 border-b border-filo py-4">
            <span className="text-[17px] leading-6 font-semibold">{s.name}</span>
            <span aria-hidden="true" className="relative h-1.5 overflow-hidden rounded-[2px] bg-carta-scura">
              <span className={`fill absolute inset-y-0 left-0 ${bar[s.level] ?? bar[2]}`} />
            </span>
            <span className="sr-only">{t.levels[(s.level || 2) - 1]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Studi: completati e in corso con il filo pieno, in programma con il filo tratteggiato terracotta.
export function Studies({ content, lang }: Props) {
  const t = ui[lang];
  if (content.education.length === 0 && content.certifications.length === 0) return null;
  return (
    <section id="studi" aria-labelledby="studi-title" className={`${section} g12 gap-y-10`}>
      <Chapter id="studi-title" label={t.eduLabel} title={t.eduTitle} />
      <div className="c5-12 flex flex-col gap-10">
        {content.education.length > 0 && (
          <ol className="m-0 grid list-none gap-6 p-0 md:grid-cols-2">
            {content.education.map((e, i) => {
              const planned = e.status === "in_programma";
              const current = e.status === "in_corso";
              return (
                <li
                  key={e.id}
                  data-reveal
                  style={{ "--d": i } as React.CSSProperties}
                  className={`flex flex-col gap-2 rounded-[12px] p-6 ${planned ? "border border-dashed border-terracotta" : "border border-filo"}`}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`label flex items-center gap-2 ${planned ? "!text-terracotta" : current ? "!text-oliva" : ""}`}>
                      <span aria-hidden="true" className={`size-2 rounded-full ${planned ? "border border-terracotta" : current ? "bg-oliva" : "bg-tenue"}`} />
                      {t.statuses[e.status] ?? e.status}
                    </span>
                    <span className="caption">{[e.startYear, e.endYear].filter(Boolean).join(" — ")}</span>
                  </div>
                  <h3 className="display m-0 text-[clamp(24px,2vw,28px)] leading-[1.1] font-bold">
                    <Rich text={tr(e.title, lang)} accentClass="" />
                  </h3>
                  <p className="caption m-0">{[e.school, e.city].filter(Boolean).join(", ")}</p>
                  {e.description && <p className="m-0 mt-1">{tr(e.description, lang)}</p>}
                </li>
              );
            })}
          </ol>
        )}
        {content.certifications.length > 0 && (
          <div data-reveal>
            <p className="label m-0 mb-3">{t.certifications}</p>
            <ul className="m-0 list-none border-t border-inchiostro p-0">
              {content.certifications.map((c) => (
                <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-4 border-b border-filo py-4">
                  <span className="font-semibold">
                    {c.url ? (
                      <a href={c.url} className="plain" target="_blank" rel="noopener">
                        {c.name} ↗
                      </a>
                    ) : (
                      c.name
                    )}
                  </span>
                  <span className="caption">{[c.issuer, c.issuedOn?.slice(0, 4)].filter(Boolean).join(" · ")}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

export function Faq({ content, lang }: Props) {
  const t = ui[lang];
  if (content.faqs.length === 0) return null;
  return (
    <section id="faq" aria-labelledby="faq-title" className={`${section} g12 gap-y-10`}>
      <Chapter id="faq-title" label={t.faqLabel} title={t.faqTitle} />
      <div className="c5-12 border-t border-inchiostro">
        {content.faqs.map((f, i) => (
          <details key={f.id} open={i === 0} className="group border-b border-filo">
            <summary className="title-m flex min-h-20 items-center justify-between gap-6 transition-colors hover:text-terracotta">
              {tr(f.question, lang)}
              <span aria-hidden="true" className="plus ui grid size-10 flex-none place-items-center rounded-[6px] border border-filo text-[22px] font-normal">
                +
              </span>
            </summary>
            <p className="mt-0 mb-8 max-w-[640px]">{tr(f.answer, lang)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
