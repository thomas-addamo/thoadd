import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { TA_PATH } from "@thoadd/ui/logo-paths";

// Immagine di anteprima quando si condivide un link (WhatsApp, LinkedIn, X, Telegram…):
// la copertina di Fornace, con i blocchi pieni a destra e il titolo della pagina.
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const fontsDir = join(process.cwd(), "public/fonts");
const font = (file: string) => readFile(join(fontsDir, file));

const c = { carta: "#F7F1E6", filo: "#D9CBB4", ink: "#2A211A", tenue: "#6B5A4C", terracotta: "#A84A28", chiara: "#F0D6C6", oliva: "#56622F", ocra: "#B8862A" };

function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <rect width="64" height="64" rx="5" fill={c.terracotta} />
      <circle cx="52.8" cy="11.2" r="4.7" fill={c.ocra} />
      <path fill={c.carta} transform="translate(6.1 58.3) scale(0.0407)" d={TA_PATH} />
    </svg>
  );
}

export async function renderOgImage({ title, kicker, subtitle }: { title?: string; kicker?: string; subtitle?: string }) {
  const [extra, serifItalic, sans] = await Promise.all([font("BricolageGrotesque-ExtraBold.ttf"), font("SourceSerif4-Italic.ttf"), font("DMSans-SemiBold.ttf")]);

  const heading = title ?? "Thomas Addamo";
  const parts = heading.split(/\*([^*]+)\*/g);
  const size = heading.length > 24 ? 84 : 112;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", background: c.carta, color: c.ink, fontFamily: "Bricolage" }}>
        {/* Fili ogni 64 px, come nella copertina di Fornace. */}
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 64 * (i + 1), height: 1, background: c.filo, opacity: 0.6, display: "flex" }} />
        ))}
        <div style={{ position: "absolute", top: 0, right: 0, width: 400, height: 380, background: c.terracotta, display: "flex" }} />
        <div style={{ position: "absolute", top: 380, right: 230, width: 170, height: 250, background: c.oliva, display: "flex" }} />
        <div style={{ position: "absolute", top: 380, right: 0, width: 230, height: 120, background: c.chiara, display: "flex" }} />
        <div style={{ position: "absolute", top: 64, right: 64, width: 136, height: 136, borderRadius: 999, background: c.ocra, display: "flex" }} />

        <div style={{ position: "absolute", top: 64, left: 64, width: 680, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "DM Sans", fontSize: 20, letterSpacing: 1.6, textTransform: "uppercase", color: c.terracotta }}>
            <div style={{ width: 14, height: 14, borderRadius: 999, background: c.ocra, display: "flex" }} />
            {kicker ?? "Curriculum vitae · Torino"}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", marginTop: 26, fontSize: size, lineHeight: 0.92, letterSpacing: -size * 0.05, columnGap: size * 0.24 }}>
            {parts.flatMap((part, i) =>
              part
                .trim()
                .split(/\s+/)
                .filter(Boolean)
                .map((w, k) => (
                  <span key={`${i}-${k}`} style={{ color: i % 2 === 1 ? c.terracotta : c.ink }}>
                    {w}
                  </span>
                )),
            )}
          </div>
          {subtitle && <div style={{ display: "flex", marginTop: 28, fontFamily: "Source Serif", fontStyle: "italic", fontSize: 30, lineHeight: 1.3, color: c.tenue }}>{subtitle}</div>}
        </div>

        <div style={{ position: "absolute", left: 64, bottom: 56, display: "flex", alignItems: "center", gap: 16 }}>
          <Mark size={52} />
          <div style={{ display: "flex", fontSize: 40, letterSpacing: -2 }}>
            thoadd<span style={{ color: c.terracotta }}>.</span>com
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Bricolage", data: extra, weight: 800, style: "normal" },
        { name: "Source Serif", data: serifItalic, weight: 400, style: "italic" },
        { name: "DM Sans", data: sans, weight: 600, style: "normal" },
      ],
    },
  );
}
