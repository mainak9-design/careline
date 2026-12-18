import { Circle, Defs, Document, Ellipse, Page, RadialGradient, Stop, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import { detailsLine } from "@/lib/log-details";
import { compareWords, cycleLengths, estimateNext, stats, warningFlags, windows } from "../cycle";
import { addDays, rangeLabel, shortDate, today as todayFn } from "../dates";
import { findPatterns } from "../patterns";
import { METRICS, SIGN_LABELS, type DailyLog, type Metric, type Period } from "../types";
import { fmt, labelOf, latestByTest, rangeLabel as labRange, vsRange, type LabResult } from "../labs";

/* Pebble palette (PDFs can't read CSS variables). */
const C = {
  canvas: "#F6F4F1", ink: "#1C1B1A", whisper: "#6F6A65", hairline: "#E8E4DF", plum: "#7A2E5C", plumSoft: "#F3E6EE",
  soon: "#9A5B12", soonSoft: "#FBF1E4", urgent: "#B42318", urgentSoft: "#FDECEA",
};
const COL: Record<Metric, [string, string, string]> = {
  pain: ["#E39A7F", "#B65A3C", "#7E3A24"], flow: ["#D9707F", "#9B2D3F", "#651B28"],
  mood: ["#7C97CF", "#2F4E8C", "#1C3160"], energy: ["#86A398", "#3F5E55", "#283D37"],
};
const LABEL: Record<Metric, string> = { pain: "Pain", flow: "Flow", mood: "Mood", energy: "Energy" };

const s = StyleSheet.create({
  page: { backgroundColor: C.canvas, padding: 36, paddingBottom: 56, fontFamily: "Helvetica", fontSize: 10, color: C.ink },
  band: { backgroundColor: C.plum, borderRadius: 18, padding: 20, color: "#fff", flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { fontSize: 20, fontFamily: "Helvetica-Bold" },
  bandSub: { fontSize: 10, color: "#F3E6EE", marginTop: 3 },
  h2: { fontSize: 13, fontFamily: "Helvetica-Bold", marginBottom: 8 },
  whisper: { color: C.whisper },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.hairline },
  row: { flexDirection: "row" },
  tile: { flex: 1, backgroundColor: "#fff", borderRadius: 14, padding: 12, borderWidth: 1, borderColor: C.hairline, alignItems: "center" },
  big: { fontSize: 22, fontFamily: "Helvetica-Bold", marginTop: 6 },
  small: { fontSize: 8.5, color: C.whisper },
  th: { fontSize: 8.5, fontFamily: "Helvetica-Bold", color: C.whisper, paddingVertical: 5 },
  td: { fontSize: 9, paddingVertical: 5 },
  footer: { position: "absolute", bottom: 20, left: 36, right: 36, flexDirection: "row", justifyContent: "space-between", fontSize: 8, color: C.whisper },
});

function Pebble({ metric, size = 30, opacity = 1 }: { metric: Metric; size?: number; opacity?: number }) {
  const [hi, mid, lo] = COL[metric];
  const id = `g-${metric}`;
  return (
    <Svg width={size} height={size * 0.82} viewBox="0 0 100 82">
      <Defs>
        <RadialGradient id={id} cx="0.36" cy="0.3" r="0.8">
          <Stop offset="0" stopColor={hi} />
          <Stop offset="0.6" stopColor={mid} />
          <Stop offset="1" stopColor={lo} />
        </RadialGradient>
      </Defs>
      <Ellipse cx="50" cy="44" rx="46" ry="36" fill={`url(#${id})`} fillOpacity={opacity} />
      <Ellipse cx="34" cy="26" rx="14" ry="7" fill="#ffffff" fillOpacity={0.35 * opacity} />
    </Svg>
  );
}

function Footer({ name }: { name: string }) {
  return (
    <View style={s.footer} fixed>
      <Text>Careline · {name} · patient-reported data, not a diagnosis</Text>
      <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </View>
  );
}

export type SummaryInput = { name: string; logs: DailyLog[]; periods: Period[]; doctor?: string | null; followUp?: string | null; metrics?: Metric[]; labs?: LabResult[] };

/** Page 1: the summary at a glance. Pages 2+: the detail. */
export function SummaryDocument({ name, logs, periods, doctor, followUp, metrics = [...METRICS], labs = [] }: SummaryInput) {
  const labRows = latestByTest(labs);
  const t = todayFn();
  const w = windows(periods);
  const now = stats(logs, w.current);
  const before = stats(logs, w.previous);
  const est = estimateNext(periods);
  const lengths = cycleLengths(periods);
  const flags = warningFlags(logs, periods);
  const patterns = findPatterns(logs, periods, doctor ? "her" : "you");
  const strip = Array.from({ length: 28 }, (_, i) => addDays(t, i - 27));
  const recent = [...logs].filter((l) => l.log_date >= addDays(t, -59)).sort((a, b) => b.log_date.localeCompare(a.log_date));
  const first = logs.map((l) => l.log_date).sort()[0];

  return (
    <Document title={`Careline summary · ${name}`} author="Careline" subject="Symptom summary">
      {/* ---------- PAGE 1: SUMMARY ---------- */}
      <Page size="A4" style={s.page}>
        <View style={s.band}>
          <View>
            <Text style={s.brand}>careline</Text>
            <Text style={s.bandSub}>Symptom summary for {name}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 10 }}>{first ? `${shortDate(first)} – ${shortDate(t)}` : "No logs yet"}</Text>
            <Text style={s.bandSub}>{doctor ? `For ${doctor}${followUp ? ` · follow-up ${shortDate(followUp)}` : ""}` : `Made ${shortDate(t)}`}</Text>
          </View>
        </View>

        <View style={[s.row, { marginTop: 16, gap: 10 }]}>
          {[["Days logged", String(logs.length)], ["Periods logged", String(periods.length)],
            ["Average cycle", lengths.length ? `${Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length)} days` : "–"],
            ["Next period", est.state === "ok" ? rangeLabel(est.from, est.to) : est.state === "varies" ? "Cycles vary" : "Needs 2 periods"]].map(([k, v]) => (
            <View key={k} style={[s.card, { flex: 1 }]}>
              <Text style={s.small}>{k}</Text>
              <Text style={{ fontSize: 14, fontFamily: "Helvetica-Bold", marginTop: 4 }}>{v}</Text>
            </View>
          ))}
        </View>

        <Text style={[s.h2, { marginTop: 18 }]}>{w.current.label} vs {w.previous.label.toLowerCase()}</Text>
        <View style={[s.row, { gap: 10 }]}>
          {metrics.map((m) => (
            <View key={m} style={s.tile}>
              <Pebble metric={m} size={34} />
              <Text style={{ fontSize: 10, fontFamily: "Helvetica-Bold", marginTop: 6 }}>{LABEL[m]}</Text>
              <Text style={s.big}>{now[m].average === null ? "–" : now[m].average!.toFixed(1)}<Text style={{ fontSize: 9, color: C.whisper }}> /10</Text></Text>
              <Text style={s.small}>{now[m].highest !== null ? `highest ${now[m].highest} · ${now[m].days} days` : `${now[m].days} days logged`}</Text>
              <Text style={{ fontSize: 8.5, marginTop: 4, textAlign: "center" }}>{compareWords(now[m].average, before[m].average)}</Text>
            </View>
          ))}
        </View>

        <Text style={[s.h2, { marginTop: 18 }]}>What stood out</Text>
        <View style={s.card}>
          {flags.length === 0 && patterns.length === 0 && <Text style={s.whisper}>No warning signs logged, and not enough cycles yet to show patterns.</Text>}
          {flags.slice(0, 4).map((f) => (
            <View key={f.id} style={[s.row, { marginBottom: 6, padding: 8, borderRadius: 10, backgroundColor: f.level === "urgent" ? C.urgentSoft : f.level === "soon" ? C.soonSoft : C.canvas }]}>
              <Text style={{ fontFamily: "Helvetica-Bold", color: f.level === "urgent" ? C.urgent : f.level === "soon" ? C.soon : C.ink, width: 60 }}>{f.level === "urgent" ? "Urgent" : f.level === "soon" ? "Soon" : "Discuss"}</Text>
              <Text style={{ flex: 1 }}>{f.title} · {shortDate(f.date)}</Text>
            </View>
          ))}
          {patterns.map((p) => (
            <View key={p.id} style={[s.row, { alignItems: "center", marginTop: 4 }]}>
              <Pebble metric={p.metric} size={14} />
              <View style={{ marginLeft: 8, flex: 1 }}>
                <Text style={{ fontFamily: "Helvetica-Bold" }}>{p.title}</Text>
                <Text style={s.small}>{p.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={[s.h2, { marginTop: 18 }]}>The last 28 days</Text>
        <View style={s.card}>
          {metrics.map((m) => (
            <View key={m} style={[s.row, { alignItems: "center", marginBottom: 4 }]}>
              <Text style={{ width: 44, fontSize: 9 }}>{LABEL[m]}</Text>
              <Svg width={460} height={16} viewBox="0 0 460 16">
                {strip.map((d, i) => {
                  const v = logs.find((l) => l.log_date === d)?.[m];
                  const x = 8 + i * 16.2;
                  return typeof v === "number"
                    ? <Circle key={d} cx={x} cy={8} r={3 + v * 0.42} fill={COL[m][1]} fillOpacity={0.25 + v * 0.075} />
                    : <Circle key={d} cx={x} cy={8} r={2.4} fill="none" stroke={C.hairline} strokeWidth={1} />;
                })}
              </Svg>
            </View>
          ))}
          <View style={[s.row, { justifyContent: "space-between", marginLeft: 44, marginTop: 2 }]}>
            <Text style={s.small}>{shortDate(strip[0])}</Text>
            <Text style={s.small}>Bigger, darker pebble = higher score · ring = not logged</Text>
            <Text style={s.small}>{shortDate(t)}</Text>
          </View>
        </View>
        <Text style={[s.small, { marginTop: 10 }]}>Scores are 0–10 as she logged them. Missing days mean not logged, not &quot;no symptoms&quot;. Warning signs are fixed rules to prompt a conversation; Careline does not diagnose.</Text>
        <Footer name={name} />
      </Page>

      {/* ---------- PAGE 2+: DETAIL ---------- */}
      <Page size="A4" style={s.page}>
        <Text style={[s.h2, { fontSize: 16 }]}>In detail</Text>
        <Text style={[s.h2, { marginTop: 8 }]}>Periods</Text>
        <View style={s.card}>
          {periods.length === 0 && <Text style={s.whisper}>No periods logged.</Text>}
          {[...periods].reverse().map((p, i, arr) => {
            const next = arr[i - 1];
            const len = p.end_date ? Math.round((Date.parse(p.end_date) - Date.parse(p.start_date)) / 864e5) + 1 : null;
            const cyc = next ? Math.round((Date.parse(next.start_date) - Date.parse(p.start_date)) / 864e5) : null;
            return (
              <View key={p.id ?? p.start_date} style={[s.row, { paddingVertical: 4, borderBottomWidth: i < arr.length - 1 ? 1 : 0, borderBottomColor: C.hairline }]}>
                <Text style={{ width: 160 }}>{shortDate(p.start_date)} – {p.end_date ? shortDate(p.end_date) : "ongoing"}</Text>
                <Text style={{ width: 110 }}>{len ? `${len} days` : ""}</Text>
                <Text style={s.whisper}>{cyc ? `cycle ${cyc} days` : ""}</Text>
              </View>
            );
          })}
        </View>

        {labRows.length > 0 && (
          <>
            <Text style={[s.h2, { marginTop: 16 }]}>Lab values · newest per test</Text>
            <View style={s.card}>
              <View style={[s.row, { borderBottomWidth: 1, borderBottomColor: C.hairline }]}>
                <Text style={[s.th, { width: 150 }]}>Test</Text><Text style={[s.th, { width: 90 }]}>Value</Text>
                <Text style={[s.th, { width: 150 }]}>Lab&apos;s printed range</Text><Text style={[s.th, { flex: 1 }]}>Date · before</Text>
              </View>
              {labRows.map((r) => {
                const st = vsRange(r);
                return (
                  <View key={`${r.test}:${r.name}`} style={[s.row, { borderBottomWidth: 1, borderBottomColor: C.hairline }]} wrap={false}>
                    <Text style={[s.td, { width: 150 }]}>{labelOf(r)}</Text>
                    <Text style={[s.td, { width: 90, fontFamily: "Helvetica-Bold" }]}>{fmt(r.value)} <Text style={{ fontFamily: "Helvetica", color: C.whisper }}>{r.unit}</Text></Text>
                    <Text style={[s.td, { width: 150, color: st === "low" || st === "high" ? C.soon : C.ink }]}>{st ? `${st === "in" ? "within" : st === "low" ? "below" : "above"} ${labRange(r)}` : "none given"}</Text>
                    <Text style={[s.td, { flex: 1, color: C.whisper }]}>{shortDate(r.report_date)}{r.previous ? ` · before ${fmt(r.previous.value)} (${shortDate(r.previous.report_date)})` : ""}</Text>
                  </View>
                );
              })}
            </View>
            <Text style={[s.small, { marginTop: 6 }]}>Read from her reports and checked by her. Ranges are the lab&apos;s own; Careline does not interpret results.</Text>
          </>
        )}

        <Text style={[s.h2, { marginTop: 16 }]}>Day by day · last 60 days</Text>
        <View style={s.card}>
          <View style={[s.row, { borderBottomWidth: 1, borderBottomColor: C.hairline }]} fixed>
            <Text style={[s.th, { width: 62 }]}>Date</Text>
            {metrics.map((m) => <Text key={m} style={[s.th, { width: 44 }]}>{LABEL[m]}</Text>)}
            <Text style={[s.th, { flex: 1 }]}>Signs · details · note</Text>
          </View>
          {recent.length === 0 && <Text style={[s.td, s.whisper]}>Nothing logged in the last 60 days.</Text>}
          {recent.map((l) => (
            <View key={l.log_date} style={[s.row, { borderBottomWidth: 1, borderBottomColor: C.hairline }]} wrap={false}>
              <Text style={[s.td, { width: 62 }]}>{shortDate(l.log_date)}</Text>
              {metrics.map((m) => <Text key={m} style={[s.td, { width: 44, color: typeof l[m] === "number" ? COL[m][2] : C.whisper }]}>{typeof l[m] === "number" ? l[m] : "–"}</Text>)}
              <Text style={[s.td, { flex: 1 }]}>
                {l.signs.length ? <Text style={{ color: C.soon }}>{l.signs.map((x) => SIGN_LABELS[x]).join(" · ")}{l.note ? "  " : ""}</Text> : null}
                {detailsLine(l) ? <Text>{detailsLine(l)}{l.note ? "  " : ""}</Text> : null}
                {l.note ? <Text style={s.whisper}>&ldquo;{l.note}&rdquo;</Text> : null}
              </Text>
            </View>
          ))}
        </View>
        <Footer name={name} />
      </Page>
    </Document>
  );
}
