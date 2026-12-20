"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Wrap } from "@/lib/github";
import { defaultWrapYear } from "@/lib/year";
import { MonthGrid, PixelNumber, Skyline, SquareBar, StreakSquares, WeekdayColumns } from "./Pixels";
import ShareCard from "./ShareCard";

const SLIDE_MS = 6500;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const fmt = (n: number) => n.toLocaleString("en-US");
function niceDate(iso: string, withWeekday = false) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    ...(withWeekday ? { weekday: "long" } : {}),
  });
}

type Slide = { id: string; auto?: boolean; render: () => React.ReactNode };

function buildSlides(w: Wrap, controls: { replay: () => void }): Slide[] {
  const slides: Slide[] = [];

  slides.push({
    id: "intro",
    render: () => (
      <>
        <PixelNumber value={String(w.year)} max={20} />
        <div className="who rise d2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="avatar" src={`/api/avatar/${w.username}`} alt="" />
          <span className="kicker">@{w.username}</span>
        </div>
        <h1 className="display rise d2">
          {w.name.split(" ")[0]}, here&apos;s your year in squares.
        </h1>
        <p className="body rise d3">Tap the right side to go on, the left side to go back.</p>
      </>
    ),
  });

  slides.push({
    id: "total",
    render: () => (
      <>
        <p className="kicker rise">This year you made</p>
        <PixelNumber value={w.total} delay={150} />
        <h2 className="headline rise d2">contributions</h2>
        <p className="body rise d3">
          Across <b>{fmt(w.activeDays)}</b> active days.
        </p>
        <div className="slide-foot">
          <Skyline days={w.days} delay={500} />
          <p className="caption">Each column is one week of {w.year}</p>
        </div>
      </>
    ),
  });

  if (w.total > 0) {
    slides.push({
      id: "heatmap",
      render: () => (
        <>
          <p className="kicker rise">Your year, month by month</p>
          <MonthGrid days={w.days} highlight={w.busiestMonth?.month} />
          {w.busiestMonth && (
            <p className="body rise d3">
              <b>{MONTHS[w.busiestMonth.month]}</b> was your biggest month, with {fmt(w.busiestMonth.count)}{" "}
              contributions.
            </p>
          )}
        </>
      ),
    });
  }

  if (w.busiestDay) {
    const bd = w.busiestDay;
    slides.push({
      id: "busiest",
      render: () => (
        <>
          <p className="kicker rise">Your biggest day</p>
          <h2 className="headline rise d1">{niceDate(bd.date, true)}</h2>
          <PixelNumber value={bd.count} max={26} delay={300} />
          <p className="body rise d3">contributions in a single day.</p>
        </>
      ),
    });
  }

  if (w.longestStreak) {
    const s = w.longestStreak;
    slides.push({
      id: "streak",
      render: () => (
        <>
          <p className="kicker rise">Your longest streak</p>
          <PixelNumber value={s.length} max={24} delay={150} />
          <h2 className="headline rise d2">{s.length === 1 ? "day" : "days in a row"}</h2>
          <StreakSquares length={s.length} />
          <p className="body rise d3">
            {s.length === 1
              ? "Your longest run was a single day. Next year, aim for two."
              : `From ${niceDate(s.start)} to ${niceDate(s.end)}, without missing a day.`}
          </p>
        </>
      ),
    });
  }

  if (w.total > 0) {
    const topDay = w.weekday.indexOf(Math.max(...w.weekday));
    slides.push({
      id: "weekday",
      render: () => (
        <>
          <p className="kicker rise">Your favourite day to code</p>
          <h2 className="display rise d1">{WEEKDAYS[topDay]}s</h2>
          <WeekdayColumns values={w.weekday} labels={WEEKDAYS.map((d) => d.slice(0, 3))} />
          <p className="body rise d3">{Math.round(w.weekendShare * 100)}% of your contributions landed on a weekend.</p>
        </>
      ),
    });
  }

  if (w.topLanguages.length) {
    const [top, ...rest] = w.topLanguages;
    slides.push({
      id: "languages",
      render: () => (
        <>
          <p className="kicker rise">Your top language</p>
          <h2 className="display rise d1">{top.name}</h2>
          <ol className="langs rise d2">
            {[top, ...rest].map((l, i) => (
              <li key={l.name}>
                <span className="lang-name">{l.name}</span>
                <SquareBar pct={l.pct} delay={400 + i * 120} />
                <span className="mono">{l.pct}%</span>
              </li>
            ))}
          </ol>
          <p className="caption rise d3">By the main language of the repos you worked on this year</p>
        </>
      ),
    });
  }

  if (w.topRepos.length) {
    slides.push({
      id: "repos",
      render: () => (
        <>
          <p className="kicker rise">Your top repos</p>
          <ol className="repos">
            {w.topRepos.map((r, i) => (
              <li key={r.name} className="rise" style={{ animationDelay: `${150 + i * 110}ms` }}>
                <PixelNumber value={String(i + 1)} max={7} delay={200 + i * 110} />
                <span className="repo-main">
                  <b>{r.name}</b>
                  <small>{[r.language, r.stars ? `★ ${fmt(r.stars)}` : null].filter(Boolean).join(" · ") || "—"}</small>
                </span>
              </li>
            ))}
          </ol>
          {w.reposCreated > 0 && (
            <p className="body rise d3">
              You started <b>{w.reposCreated}</b> new {w.reposCreated === 1 ? "repo" : "repos"} this year.
            </p>
          )}
        </>
      ),
    });
  }

  slides.push({
    id: "persona",
    render: () => (
      <>
        <p className="kicker rise">Your coder personality</p>
        <h2 className="display rise d1">{w.persona.title}</h2>
        <p className="body rise d2">{w.persona.blurb}</p>
        <div className="slide-foot">
          <Skyline days={w.days} rows={5} delay={400} />
        </div>
      </>
    ),
  });

  slides.push({
    id: "summary",
    auto: false,
    render: () => <Summary wrap={w} replay={controls.replay} />,
  });

  return slides;
}

function Summary({ wrap, replay }: { wrap: Wrap; replay: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function download() {
    if (!cardRef.current) return;
    setStatus("Rendering…");
    try {
      const { toPng } = await import("html-to-image");
      const url = await toPng(cardRef.current, { pixelRatio: 3, cacheBust: true });
      const a = document.createElement("a");
      a.href = url;
      a.download = `${wrap.username}-github-wrap-${wrap.year}.png`;
      a.click();
      setStatus(null);
    } catch {
      setStatus("Couldn't render the image. Try a screenshot instead.");
    }
  }

  function shareOnLinkedIn() {
    const lines = [
      `My GitHub Wrap ${wrap.year}`,
      "",
      `${fmt(wrap.total)} contributions across ${fmt(wrap.activeDays)} active days`,
      wrap.longestStreak && wrap.longestStreak.length > 1 ? `Longest streak: ${wrap.longestStreak.length} days in a row` : null,
      wrap.busiestDay ? `Busiest day: ${niceDate(wrap.busiestDay.date)} (${fmt(wrap.busiestDay.count)} contributions)` : null,
      wrap.topLanguages[0] ? `Top language: ${wrap.topLanguages[0].name}` : null,
      `Coder personality: ${wrap.persona.title}`,
      "",
      `See your own year in squares: ${window.location.origin}/${wrap.username}${wrap.year === defaultWrapYear() ? "" : `?year=${wrap.year}`}`,
      "",
      "#GitHubWrap #GitHub #Coding",
    ].filter((l) => l !== null);
    const url = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setStatus("Tip: download the image and attach it to your post");
    setTimeout(() => setStatus(null), 5000);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus("Link copied");
    } catch {
      setStatus(window.location.href);
    }
    setTimeout(() => setStatus(null), 2000);
  }

  return (
    <div className="summary">
      <div className="rise">
        <ShareCard ref={cardRef} wrap={wrap} />
      </div>
      <div className="summary-actions rise d2">
        <button onClick={download}>Download image</button>
        <button className="linkedin" onClick={shareOnLinkedIn}>
          Share on LinkedIn
        </button>
        <button className="ghost" onClick={copyLink}>
          Copy link
        </button>
      </div>
      <div className="summary-links rise d3">
        <button className="textlink" onClick={replay}>
          Replay
        </button>
        <Link className="textlink" href="/">
          Unwrap someone else
        </Link>
      </div>
      <p className="status" aria-live="polite">
        {status}
      </p>
      <p className="disclaimer">Unofficial fan project. Not affiliated with GitHub.</p>
    </div>
  );
}

export default function Story({ wrap }: { wrap: Wrap }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const pressStart = useRef(0);

  const replay = useCallback(() => setIndex(0), []);
  const slides = useMemo(() => buildSlides(wrap, { replay }), [wrap, replay]);
  const slide = slides[index];
  const isLast = index === slides.length - 1;

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, slides.length - 1)), [slides.length]);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " " && (e.target as HTMLElement).tagName !== "BUTTON") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const isControl = (t: EventTarget) => (t as HTMLElement).closest("button, a, input");

  function onPointerDown(e: React.PointerEvent) {
    if (isControl(e.target)) return;
    pressStart.current = Date.now();
    setPaused(true);
  }

  function onPointerUp(e: React.PointerEvent) {
    if (isControl(e.target) || !pressStart.current) return;
    const held = Date.now() - pressStart.current;
    pressStart.current = 0;
    setPaused(false);
    if (held > 300) return; // a long press only pauses
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (e.clientX - rect.left < rect.width * 0.3) prev();
    else next();
  }

  return (
    <main className="stage">
      <div
        className="story"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerLeave={() => {
          pressStart.current = 0;
          setPaused(false);
        }}
      >
        <div className="progress">
          {slides.map((s, i) => (
            <span key={s.id} className={i < index ? "done" : ""}>
              {i === index && (
                <i
                  key={`${s.id}-${index}`}
                  className={slide.auto === false ? "full" : ""}
                  style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: paused ? "paused" : "running" }}
                  onAnimationEnd={() => !isLast && next()}
                />
              )}
            </span>
          ))}
        </div>
        <div className="story-top">
          <Link href="/" className="brand">
            git wrap
          </Link>
          <span className="mono">{wrap.year}</span>
        </div>
        <section key={slide.id} className={`slide slide-${slide.id}`}>
          {slide.render()}
        </section>
        {!wrap.profileAvailable && slide.id === "intro" && (
          <p className="note">GitHub&apos;s API is rate-limiting this server, so the repo and language slides are skipped.</p>
        )}
      </div>
    </main>
  );
}
