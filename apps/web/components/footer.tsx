import Link from "next/link";
import type { Content } from "@thoadd/db/content";
import { homePath, localePath, ui, type Lang } from "@/lib/i18n";
import { DownloadCv } from "./download-cv";
import { Rich } from "./rich";

// Il footer è la copertina finale: un blocco pieno di terracotta con il CV,
// i contatti, i siti dei progetti e il nome gigante che sale dal bordo.
export function Footer({ content, lang, onHome = true }: { content: Content; lang: Lang; onHome?: boolean }) {
  const t = ui[lang];
  const { profile: me, links, cv } = content;
  const sites = content.projects.filter((p) => p.url);
  const anchor = (id: string) => (onHome ? `#${id}` : `${homePath(lang)}#${id}`);
  const link = "ui flex min-h-9 w-fit items-center text-[15px] text-su-terracotta underline decoration-[color-mix(in_srgb,currentColor_40%,transparent)] underline-offset-4 hover:text-su-terracotta hover:decoration-current";

  return (
    <footer id="contatti" aria-labelledby="footer-title" className="foot-wipe relative overflow-hidden bg-terracotta text-su-terracotta">
      <div className="wrap pt-[clamp(56px,7vw,96px)]">
        <div className="g12 gap-y-12">
          <div className="c1-6 flex flex-col items-start gap-5" data-reveal>
            <p className="label m-0 !text-[var(--t-su-terracotta-tenue)]">{t.cvCardKicker}</p>
            <h2 id="footer-title" className="display m-0 text-[clamp(40px,4.6vw,68px)] leading-[0.98] tracking-[-0.045em]">
              <Rich text={t.cvCardTitle} accentClass="!text-su-terracotta underline decoration-ocra decoration-[0.08em] underline-offset-[0.12em]" />
            </h2>
            <DownloadCv cv={cv} lang={lang} label={t.downloadCv} className="mt-2 h-12 !bg-su-terracotta px-6 text-[15px] !text-terracotta hover:!bg-inchiostro hover:!text-carta" />
          </div>

          <div className={`c7-12 grid grid-cols-2 gap-6 ${sites.length ? "sm:grid-cols-3" : ""}`} data-reveal style={{ "--d": 1 } as React.CSSProperties}>
            <div className="flex flex-col gap-1">
              <p className="label m-0 mb-2 !text-[var(--t-su-terracotta-tenue)]">{t.contacts}</p>
              {me.email && (
                <a href={`mailto:${me.email}`} className={link}>
                  {me.email}
                </a>
              )}
              {links.map((l) => (
                <a key={l.id} href={l.url} className={link} rel="me noopener" target="_blank">
                  {l.label ?? l.kind} <span aria-hidden="true">&nbsp;↗</span>
                </a>
              ))}
            </div>
            {sites.length > 0 && (
              <div className="flex flex-col gap-1">
                <p className="label m-0 mb-2 !text-[var(--t-su-terracotta-tenue)]">{t.nav.progetti}</p>
                {sites.map((p) => (
                  <a key={p.slug} href={p.url!} className={link} rel="noopener" target="_blank">
                    {p.title} <span aria-hidden="true">&nbsp;↗</span>
                  </a>
                ))}
              </div>
            )}
            <nav aria-label={t.footerNav} className="flex flex-col gap-1">
              <p className="label m-0 mb-2 !text-[var(--t-su-terracotta-tenue)]">{t.page}</p>
              <a href={anchor("profilo")} className={link}>
                {t.nav.profilo}
              </a>
              <a href={anchor("progetti")} className={link}>
                {t.nav.progetti}
              </a>
              <Link href={localePath(lang, "/copyright")} className={link}>
                {t.copyright}
              </Link>
              <Link href={localePath(lang, "/privacy")} className={link}>
                {t.privacy}
              </Link>
            </nav>
          </div>
        </div>

        <div className="ui mt-[clamp(48px,6vw,80px)] flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-[color-mix(in_srgb,var(--t-su-terracotta)_30%,transparent)] py-4 text-[13px] text-[var(--t-su-terracotta-tenue)]">
          <span>
            © {new Date().getFullYear()} {me.fullName}. {t.rights}
          </span>
          <span>{t.trademark}</span>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="wordmark display m-0 mb-[calc(-0.2em+env(safe-area-inset-bottom))] text-center text-[clamp(112px,27vw,400px)] leading-none tracking-[-0.06em] whitespace-nowrap select-none"
      >
        thoadd<span className="text-ocra">.</span>
      </p>
    </footer>
  );
}
