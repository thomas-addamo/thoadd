import { Document, Font, Link, Page, Path, Rect, renderToBuffer, Circle, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { CvContent } from "@thoadd/db/content";
import type { Localized } from "@thoadd/db/schema";
import { TA_PATH } from "@thoadd/ui/logo-paths";

export type Lang = "it" | "en";

// Le misure del design sono in px su un A4 di 794 px: in punti PDF valgono 0,75.
const px = (n: number) => n * 0.75;

// Fornace: carta, inchiostro, un solo colore che parla.
const color = {
  carta: "#F7F1E6",
  cartaScura: "#ECE2D0",
  filo: "#D9CBB4",
  ink: "#2A211A",
  tenue: "#6B5A4C",
  terracotta: "#A84A28",
  terracottaChiara: "#F0D6C6",
  oliva: "#56622F",
  ocra: "#B8862A",
};

const labels = {
  it: {
    profile: "Profilo",
    experience: "Percorso",
    statuses: { completato: "Completato", in_corso: "In corso", in_programma: "In programma" } as Record<string, string>,
    education: "Studi",
    projects: "Progetti",
    skills: "Competenze",
    languages: "Lingue",
    now: "oggi",
    native: "madrelingua",
    base: "Base",
    contact: "Contatto",
    site: "Sito",
    otherSkills: "Competenze",
    always: "Versione sempre aggiornata",
    kicker: "Curriculum vitae",
    kinds: { attestato: "Attestato", qualifica: "Qualifica", attivita: "Attività", esperienza: "Esperienza" } as Record<string, string>,
    consent: "Autorizzo il trattamento dei miei dati personali ai sensi del Regolamento UE 2016/679 (GDPR).",
  },
  en: {
    profile: "Profile",
    experience: "Journey",
    statuses: { completato: "Completed", in_corso: "In progress", in_programma: "Planned" } as Record<string, string>,
    education: "Studies",
    projects: "Projects",
    skills: "Skills",
    languages: "Languages",
    now: "now",
    native: "native",
    base: "Based in",
    contact: "Contact",
    site: "Website",
    otherSkills: "Skills",
    always: "Always the latest version",
    kicker: "Curriculum vitae",
    kinds: { attestato: "Certificate", qualifica: "Qualification", attivita: "Activity", esperienza: "Experience" } as Record<string, string>,
    consent: "I authorise the processing of my personal data under EU Regulation 2016/679 (GDPR).",
  },
};

const tr = (v: Localized | null | undefined, lang: Lang) => (v ? (lang === "en" && v.en) || v.it : "");

let fontsReady: Promise<void> | null = null;

// I caratteri di Fornace arrivano da thoadd.com/fonts (TTF statici, che il motore PDF sa leggere).
async function registerFonts(fontBaseUrl: string) {
  Font.register({
    family: "Bricolage",
    fonts: [
      { src: `${fontBaseUrl}/BricolageGrotesque-Bold.ttf`, fontWeight: 700 },
      { src: `${fontBaseUrl}/BricolageGrotesque-ExtraBold.ttf`, fontWeight: 800 },
    ],
  });
  Font.register({
    family: "Serif",
    fonts: [
      { src: `${fontBaseUrl}/SourceSerif4-Regular.ttf`, fontWeight: 400 },
      { src: `${fontBaseUrl}/SourceSerif4-Italic.ttf`, fontWeight: 400, fontStyle: "italic" },
      { src: `${fontBaseUrl}/SourceSerif4-SemiBold.ttf`, fontWeight: 600 },
    ],
  });
  Font.register({
    family: "DM",
    fonts: [
      { src: `${fontBaseUrl}/DMSans-Regular.ttf`, fontWeight: 400 },
      { src: `${fontBaseUrl}/DMSans-SemiBold.ttf`, fontWeight: 600 },
    ],
  });
  Font.registerHyphenationCallback((word) => [word]);
}

const s = StyleSheet.create({
  page: { fontFamily: "Serif", fontSize: px(13), lineHeight: 1.5, color: color.ink, backgroundColor: color.carta, paddingBottom: px(80) },
  wrap: { paddingHorizontal: px(56) },
  label: { fontFamily: "DM", fontWeight: 600, fontSize: px(10.5), letterSpacing: 0.9, textTransform: "uppercase", color: color.tenue },
  caption: { fontFamily: "DM", fontSize: px(11.5), color: color.tenue },
  display: { fontFamily: "Bricolage", fontWeight: 800 },
  row: { flexDirection: "row", paddingVertical: px(10), borderBottomWidth: 0.75, borderBottomColor: color.filo },
  kindCol: { width: px(128), marginRight: px(16), paddingTop: px(2) },
  footer: { position: "absolute", left: px(56), right: px(56), bottom: px(28), flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 0.75, borderTopColor: color.filo, paddingTop: px(10) },
});

// "Il mio *percorso*": la parola tra asterischi resta nello stesso carattere, in terracotta.
function Rich({ text, accent = color.terracotta }: { text: string; accent?: string }) {
  const parts = text.split(/\*([^*]+)\*/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <Text key={i} style={{ color: accent }}>
            {part}
          </Text>
        ) : (
          part
        ),
      )}
    </>
  );
}

// Il simbolo: mattone di terracotta, "ta" in carta, disco ocra.
function Mark({ size, inverse = false }: { size: number; inverse?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={0} y={0} width={64} height={64} rx={5} fill={inverse ? color.carta : color.terracotta} />
      <Circle cx={52.8} cy={11.2} r={4.7} fill={color.ocra} />
      <Path d={TA_PATH} fill={inverse ? color.terracotta : color.carta} transform="translate(6.1 58.3) scale(0.0407)" />
    </Svg>
  );
}

function Wordmark({ size }: { size: number }) {
  return (
    <Text style={[s.display, { fontSize: size, letterSpacing: -size * 0.05, lineHeight: 1 }]}>
      thoadd<Text style={{ color: color.terracotta }}>.</Text>
    </Text>
  );
}

function Qr({ modules, size, fill }: { modules: boolean[][]; size: number; fill: string }) {
  const n = modules.length;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${n} ${n}`}>
      {modules.flatMap((row, y) => row.map((on, x) => (on ? <Rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={fill} /> : null)))}
    </Svg>
  );
}

// Intestazione di capitolo: numero in terracotta, titolo, filo sotto.
function Chapter({ n, children }: { n: number; children: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", borderBottomWidth: 0.75, borderBottomColor: color.ink, paddingBottom: px(6), marginBottom: px(2) }}>
      <Text style={[s.display, { fontSize: px(26), lineHeight: 0.9, letterSpacing: -0.8, color: color.terracotta, marginRight: px(10) }]}>{String(n).padStart(2, "0")}</Text>
      <Text style={{ fontFamily: "Bricolage", fontWeight: 700, fontSize: px(19), lineHeight: 1, letterSpacing: -0.4 }}>{children}</Text>
    </View>
  );
}

function PageFooter({ page }: { page: string }) {
  return (
    <View style={s.footer} fixed>
      <Wordmark size={px(14)} />
      <Text style={s.caption}>{page}</Text>
    </View>
  );
}

const year = (d: string | null) => (d ? d.slice(0, 4) : null);

function CvDocument({ c, lang, qr }: { c: CvContent; lang: Lang; qr: boolean[][] }) {
  const t = labels[lang];
  const me = c.profile;
  const [first, ...rest] = me.fullName.split(" ");
  const pageW = px(794);
  let n = 0;

  const skillGroups = new Map<string, string[]>();
  for (const skill of c.skills) {
    const key = skill.category || t.otherSkills;
    skillGroups.set(key, [...(skillGroups.get(key) ?? []), skill.name]);
  }
  const facts = [
    { label: t.base, value: me.city ? `${me.city}, Italia` : "Italia" },
    { label: t.contact, value: me.email },
    { label: t.site, value: "thoadd.com" },
  ].filter((f) => f.value);

  return (
    <Document title={`${me.fullName} — CV`} author={me.fullName} language={lang}>
      <Page size="A4" style={s.page}>
        {/* La copertina di Fornace in piccolo: blocchi pieni in alto a destra. */}
        <Svg style={{ position: "absolute", top: 0, left: 0 }} width={pageW} height={px(280)}>
          <Rect x={pageW - px(250)} y={0} width={px(250)} height={px(196)} fill={color.terracotta} />
          <Rect x={pageW - px(250)} y={px(196)} width={px(104)} height={px(64)} fill={color.oliva} />
          <Rect x={pageW - px(146)} y={px(196)} width={px(146)} height={px(34)} fill={color.terracottaChiara} />
          <Circle cx={pageW - px(70)} cy={px(70)} r={px(30)} fill={color.ocra} />
        </Svg>

        <View style={[s.wrap, { paddingTop: px(52), width: "68%" }]}>
          <Text style={[s.label, { color: color.terracotta }]}>{t.kicker} · {new Date().getFullYear()}</Text>
          <Text style={[s.display, { marginTop: px(10), fontSize: px(58), lineHeight: 0.9, letterSpacing: -2.2 }]}>{first}</Text>
          <Text style={[s.display, { fontSize: px(58), lineHeight: 0.9, letterSpacing: -2.2 }]}>{rest.join(" ")}</Text>
          <Text style={{ marginTop: px(14), fontStyle: "italic", fontSize: px(14.5), lineHeight: 1.45, color: color.tenue }}>
            <Rich text={tr(me.tagline, lang)} accent={color.ink} />
          </Text>
        </View>

        <View style={[s.wrap, { marginTop: px(24) }]}>
          <View style={{ flexDirection: "row", borderTopWidth: 0.75, borderTopColor: color.ink }}>
            {facts.map((f, i) => (
              <View key={f.label} style={{ flex: 1, paddingTop: px(8), paddingLeft: i ? px(12) : 0, borderLeftWidth: i ? 0.75 : 0, borderLeftColor: color.filo }}>
                <Text style={s.label}>{f.label}</Text>
                <Text style={{ fontFamily: "DM", fontSize: px(12.5), marginTop: px(2) }}>{f.value}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={[s.wrap, { marginTop: px(32) }]}>
          <Chapter n={++n}>{t.profile}</Chapter>
          <Text style={{ marginTop: px(10) }}>{tr(me.bio, lang)}</Text>
        </View>

        {c.experiences.length > 0 && (
          <View style={[s.wrap, { marginTop: px(28) }]}>
            <Chapter n={++n}>{t.experience}</Chapter>
            {c.experiences.map((e) => {
              const from = year(e.startDate);
              const to = year(e.endDate);
              const range = !from ? "" : !to ? `${from} — ${t.now}` : from === to ? from : `${from} — ${to}`;
              const meta = [e.company, range, e.city].filter(Boolean).join(" · ");
              const bullets = tr(e.description, lang).split("\n").map((l) => l.trim()).filter(Boolean);
              return (
                <View key={e.id} style={s.row} wrap={false}>
                  <Text style={[s.label, s.kindCol, { color: color.terracotta }]}>{t.kinds[e.kind] ?? e.kind}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: "Bricolage", fontWeight: 700, fontSize: px(14.5), lineHeight: 1.2, letterSpacing: -0.2 }}>{tr(e.role, lang)}</Text>
                    {meta && <Text style={[s.caption, { marginTop: px(2) }]}>{meta}</Text>}
                    {bullets.map((b, i) => (
                      <Text key={i} style={{ marginTop: px(i === 0 ? 4 : 2) }}>
                        {bullets.length > 1 ? `•  ${b}` : b}
                      </Text>
                    ))}
                    {e.technologies.length > 0 && <Text style={[s.caption, { marginTop: px(4) }]}>{e.technologies.join(" · ")}</Text>}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <PageFooter page="1 / 2" />
      </Page>

      <Page size="A4" style={[s.page, { paddingTop: px(52), paddingBottom: px(80) }]}>
        {c.projects.length > 0 && (
          <View style={s.wrap}>
            <Chapter n={++n}>{t.projects}</Chapter>
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: px(-6), marginTop: px(6) }}>
              {c.projects.map((p) => (
                <View key={p.id} style={{ width: c.projects.length <= 2 ? "50%" : "33.333%", padding: px(6) }} wrap={false}>
                  <View style={{ padding: px(14), borderRadius: px(8), borderWidth: 0.75, borderColor: color.filo, minHeight: px(110) }}>
                    <Text style={[s.label, { color: color.terracotta }]}>{[tr(p.kind, lang), p.year].filter(Boolean).join(" · ")}</Text>
                    <Text style={[s.display, { marginTop: px(4), fontSize: px(17), lineHeight: 1.1, letterSpacing: -0.5 }]}>{p.title}</Text>
                    <Text style={{ marginTop: px(4) }}>{tr(p.summary, lang)}</Text>
                    {(p.url ?? p.repoUrl) && (
                      <Link src={(p.url ?? p.repoUrl)!} style={[s.caption, { marginTop: px(6), color: color.terracotta, textDecoration: "none" }]}>
                        {p.url ? p.url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0] : `GitHub · ${p.repoUrl!.split("/").pop()}`}
                      </Link>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {skillGroups.size > 0 && (
          <View style={[s.wrap, { marginTop: px(24) }]} wrap={false}>
            <Chapter n={++n}>{t.skills}</Chapter>
            {[...skillGroups].map(([group, names]) => (
              <View key={group} style={s.row}>
                {skillGroups.size > 1 && <Text style={[s.label, s.kindCol]}>{group}</Text>}
                <Text style={{ flex: 1 }}>{names.join(" · ")}</Text>
              </View>
            ))}
          </View>
        )}

        {(c.education.length > 0 || c.certifications.length > 0) && (
          <View style={[s.wrap, { marginTop: px(24) }]} wrap={false}>
            <Chapter n={++n}>{t.education}</Chapter>
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: px(-6), marginTop: px(6) }}>
              {c.education.map((e) => {
                const planned = e.status === "in_programma";
                return (
                  <View key={`e${e.id}`} style={{ width: "50%", padding: px(6) }}>
                    <View style={{ padding: px(14), borderRadius: px(8), borderWidth: 0.75, borderStyle: planned ? "dashed" : "solid", borderColor: planned ? color.terracotta : color.filo }}>
                      <Text style={[s.label, { color: planned ? color.terracotta : e.status === "in_corso" ? color.oliva : color.tenue }]}>
                        {[t.statuses[e.status], [e.startYear, e.endYear].filter(Boolean).join(" — ")].filter(Boolean).join(" · ")}
                      </Text>
                      <Text style={{ fontFamily: "Bricolage", fontWeight: 700, marginTop: px(4), fontSize: px(15), lineHeight: 1.15, letterSpacing: -0.3 }}>
                        <Rich text={tr(e.title, lang)} accent={color.ink} />
                      </Text>
                      <Text style={[s.caption, { marginTop: px(3) }]}>{[e.school, e.city].filter(Boolean).join(", ")}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
            {c.certifications.map((cert) => (
              <View key={`c${cert.id}`} style={s.row}>
                <Text style={[s.label, s.kindCol]}>{cert.issuedOn?.slice(0, 4) ?? ""}</Text>
                <Text style={{ flex: 1 }}>
                  <Text style={{ fontWeight: 600 }}>{cert.name}</Text>
                  {cert.issuer && ` · ${cert.issuer}`}
                </Text>
              </View>
            ))}
          </View>
        )}

        {c.languages.length > 0 && (
          <View style={[s.wrap, { marginTop: px(24) }]} wrap={false}>
            <Chapter n={++n}>{t.languages}</Chapter>
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: px(8) }}>
              {c.languages.map((l) => (
                <Text key={l.id} style={{ marginRight: px(28) }}>
                  <Text style={{ fontWeight: 600 }}>{tr(l.name, lang)}</Text>
                  <Text style={{ color: color.tenue }}> · {l.level === "native" ? t.native : l.level}</Text>
                </Text>
              ))}
            </View>
          </View>
        )}

        {/* In fondo: il blocco di terracotta con il simbolo e il QR verso la versione sempre aggiornata. */}
        <View style={[s.wrap, { marginTop: "auto", paddingTop: px(24) }]} wrap={false}>
          <Text style={[s.caption, { marginBottom: px(10), fontSize: px(10.5) }]}>{t.consent}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: color.terracotta, borderRadius: px(8), padding: px(16) }}>
            <Mark size={px(56)} inverse />
            <View style={{ flex: 1, marginLeft: px(14) }}>
              <Text style={[s.display, { color: color.carta, fontSize: px(19), letterSpacing: -0.5 }]}>{t.always}</Text>
              <Text style={{ fontFamily: "DM", color: color.terracottaChiara, fontSize: px(12), marginTop: px(2) }}>
                {["thoadd.com", me.email].filter(Boolean).join(" · ")}
              </Text>
            </View>
            <View style={{ backgroundColor: color.carta, padding: px(6), borderRadius: px(4) }}>
              <Qr modules={qr} size={px(64)} fill={color.ink} />
            </View>
          </View>
        </View>

        <PageFooter page="2 / 2" />
      </Page>
    </Document>
  );
}

// Il PDF del CV in una lingua, costruito dagli stessi dati della home.
export async function renderCvPdf(content: CvContent, lang: Lang, { fontBaseUrl }: { fontBaseUrl: string }) {
  fontsReady ??= registerFonts(fontBaseUrl);
  await fontsReady;
  const qr = QRCode.create("https://thoadd.com", { errorCorrectionLevel: "M" }).modules;
  const n = qr.size;
  const modules = Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => Boolean(qr.get(x, y))));
  return renderToBuffer(<CvDocument c={content} lang={lang} qr={modules} />);
}
