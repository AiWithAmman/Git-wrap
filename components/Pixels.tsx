// Everything in Git Wrap is drawn from the same material as a GitHub
// contribution graph: small rounded squares in five levels of green.

import type { Day } from "@/lib/github";

const FONT: Record<string, string[]> = {
  "0": ["111", "101", "101", "101", "111"],
  "1": ["010", "110", "010", "010", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "3": ["111", "001", "111", "001", "111"],
  "4": ["101", "101", "111", "001", "001"],
  "5": ["111", "100", "111", "001", "111"],
  "6": ["111", "100", "111", "101", "111"],
  "7": ["111", "001", "001", "001", "001"],
  "8": ["111", "101", "111", "101", "111"],
  "9": ["111", "101", "111", "001", "111"],
  ",": ["0", "0", "0", "1", "1"],
};

// A stable pseudo-random level (mostly 4, sometimes 3) so lit squares have a little texture,
// like a real contribution graph, but render the same every time.
const shade = (i: number) => ((i * 7919 + 13) % 4 === 0 ? 3 : 4);

export function level(count: number, max: number) {
  if (count <= 0) return 0;
  const r = count / Math.max(1, max);
  return r > 0.6 ? 4 : r > 0.3 ? 3 : r > 0.12 ? 2 : 1;
}

/** A number drawn in 3x5 pixel digits made of contribution squares. */
export function PixelNumber({
  value,
  max = 18,
  width = 300,
  delay = 0,
}: {
  value: number | string;
  max?: number;
  width?: number;
  delay?: number;
}) {
  const text = typeof value === "number" ? value.toLocaleString("en-US") : value;
  const chars = text.split("").filter((c) => FONT[c]);
  const cols = chars.reduce((s, c) => s + FONT[c][0].length, 0) + Math.max(0, chars.length - 1);
  const cell = Math.max(5, Math.min(max, Math.floor(width / (cols * 1.25))));
  const gap = Math.max(1, Math.round(cell * 0.25));
  const radius = Math.max(1, Math.round(cell * 0.2));

  let offset = 0;
  return (
    <div className="pxnum" role="img" aria-label={text} style={{ gap: cell }}>
      {chars.map((c, ci) => {
        const glyph = FONT[c];
        const w = glyph[0].length;
        const start = offset;
        offset += w + 1;
        return (
          <div key={ci} className="pxchar" style={{ gridTemplateColumns: `repeat(${w}, ${cell}px)`, gap }}>
            {glyph.flatMap((row, r) =>
              row.split("").map((b, x) => (
                <span
                  key={`${r}-${x}`}
                  className={b === "1" ? "sq on" : "sq"}
                  data-l={b === "1" ? shade(start + x + r * 3) : 0}
                  style={{
                    width: cell,
                    height: cell,
                    borderRadius: radius,
                    animationDelay: b === "1" ? `${delay + (start + x) * 40 + r * 25}ms` : undefined,
                  }}
                />
              )),
            )}
          </div>
        );
      })}
    </div>
  );
}

/** The year's weeks as a skyline: each column is one week, stacked in squares. */
export function Skyline({ days, rows = 8, delay = 0 }: { days: Day[]; rows?: number; delay?: number }) {
  const weeks: number[] = [];
  days.forEach((d, i) => {
    weeks[Math.floor(i / 7)] = (weeks[Math.floor(i / 7)] ?? 0) + d.count;
  });
  const max = Math.max(1, ...weeks);
  return (
    <div className="skyline" aria-hidden style={{ gridTemplateColumns: `repeat(${weeks.length}, 1fr)` }}>
      {weeks.map((w, ci) => {
        // square-root scale so one huge week doesn't flatten the rest of the year
        const h = w === 0 ? 0 : Math.max(1, Math.round(Math.sqrt(w / max) * rows));
        return (
          <div key={ci} className="sky-col">
            {Array.from({ length: h }, (_, r) => (
              <span
                key={r}
                className="sq on"
                data-l={r >= rows * 0.75 ? 4 : r >= rows * 0.45 ? 3 : r >= rows * 0.2 ? 2 : 1}
                style={{ animationDelay: `${delay + ci * 18 + r * 35}ms` }}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Twelve small month calendars, one square per day. */
export function MonthGrid({ days, highlight }: { days: Day[]; highlight?: number }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const byMonth: Day[][] = Array.from({ length: 12 }, () => []);
  for (const d of days) byMonth[parseInt(d.date.slice(5, 7), 10) - 1].push(d);
  const year = days[0]?.date.slice(0, 4) ?? "2026";

  return (
    <div className="months">
      {byMonth.map((list, m) => {
        const offset = new Date(`${year}-${String(m + 1).padStart(2, "0")}-01T00:00:00Z`).getUTCDay();
        return (
          <div key={m} className={`month${m === highlight ? " hl" : ""}`}>
            <small>{MONTHS[m]}</small>
            <div className="month-grid">
              {Array.from({ length: offset }, (_, i) => (
                <span key={`p${i}`} className="sq pad" />
              ))}
              {list.map((d, i) => (
                <span
                  key={d.date}
                  className={d.count ? "sq on" : "sq"}
                  data-l={level(d.count, max)}
                  style={{ animationDelay: `${m * 70 + i * 6}ms` }}
                  title={`${d.count} on ${d.date}`}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** A horizontal bar made of `n` squares. */
export function SquareBar({ pct, n = 20, delay = 0 }: { pct: number; n?: number; delay?: number }) {
  const lit = Math.max(1, Math.round((pct / 100) * n));
  return (
    <span className="sqbar" aria-hidden style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
      {Array.from({ length: n }, (_, i) => (
        <span
          key={i}
          className={i < lit ? "sq on" : "sq"}
          data-l={i < lit ? 3 + (i === lit - 1 ? 1 : 0) : 0}
          style={{ animationDelay: `${delay + i * 30}ms` }}
        />
      ))}
    </span>
  );
}

/** Weekday totals as columns of stacked squares. */
export function WeekdayColumns({ values, labels }: { values: number[]; labels: string[] }) {
  const max = Math.max(1, ...values);
  const top = values.indexOf(max);
  const rows = 10;
  return (
    <div className="wkcols">
      {values.map((v, i) => {
        const h = v === 0 ? 0 : Math.max(1, Math.round((v / max) * rows));
        return (
          <div key={i} className="wkcol">
            <div className="wkstack">
              {Array.from({ length: rows }, (_, r) => (
                <span
                  key={r}
                  className={r < h ? "sq on" : "sq"}
                  data-l={r < h ? (i === top ? 4 : 2) : 0}
                  style={{ animationDelay: `${300 + i * 60 + r * 40}ms` }}
                />
              ))}
            </div>
            <em className={i === top ? "top" : ""}>{labels[i]}</em>
          </div>
        );
      })}
    </div>
  );
}

/** One square per day of the streak, filling in order. */
export function StreakSquares({ length }: { length: number }) {
  const shown = Math.min(length, 112);
  return (
    <div className="streak" aria-hidden>
      {Array.from({ length: shown }, (_, i) => (
        <span key={i} className="sq on" data-l={4} style={{ animationDelay: `${500 + i * 14}ms` }} />
      ))}
      {length > shown && <em>+{length - shown}</em>}
    </div>
  );
}
