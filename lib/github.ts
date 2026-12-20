import { defaultWrapYear } from "./year";

// Builds a year-in-review ("wrap") for a GitHub user from public data only.
// - Contribution calendar: scraped from github.com/users/<u>/contributions (no token needed)
// - Profile + repos: GitHub REST API (unauthenticated: 60 req/h per server IP;
//   set GITHUB_TOKEN in .env.local to raise that to 5,000)

export type Day = { date: string; count: number };

export type Persona = { title: string; blurb: string };

export type Wrap = {
  username: string;
  name: string;
  year: number;
  total: number;
  activeDays: number;
  days: Day[];
  monthly: number[]; // 12 entries
  weekday: number[]; // 7 entries, Sunday first
  busiestDay: Day | null;
  busiestMonth: { month: number; count: number } | null;
  longestStreak: { length: number; start: string; end: string } | null;
  weekendShare: number; // 0..1
  topLanguages: { name: string; pct: number }[];
  topRepos: { name: string; stars: number; language: string | null; description: string | null }[];
  reposCreated: number;
  followers: number;
  totalStars: number;
  persona: Persona;
  profileAvailable: boolean;
};

export class WrapError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

const USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

export function isValidUsername(u: string) {
  return USERNAME_RE.test(u);
}

function apiHeaders(): Record<string, string> {
  const h: Record<string, string> = {
    "User-Agent": "git-wrap",
    Accept: "application/vnd.github+json",
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function fetchCalendar(username: string, year: number): Promise<Day[]> {
  const url = `https://github.com/users/${encodeURIComponent(username)}/contributions?from=${year}-01-01&to=${year}-12-31`;
  const res = await fetch(url, { headers: { "User-Agent": "git-wrap" }, next: { revalidate: 3600 } });
  if (res.status === 404) throw new WrapError(`We couldn't find a GitHub user called "${username}".`, 404);
  if (!res.ok) throw new WrapError("GitHub didn't respond. Try again in a minute.", 502);
  const html = await res.text();

  // Each day is a <td data-date="YYYY-MM-DD" id="contribution-day-component-R-C">,
  // and its count lives in a <tool-tip for="that id">N contributions on ...</tool-tip>.
  const idToDate = new Map<string, string>();
  for (const m of html.matchAll(/<td\b[^>]*>/g)) {
    const date = m[0].match(/data-date="(\d{4}-\d{2}-\d{2})"/);
    const id = m[0].match(/\sid="([^"]+)"/);
    if (date && id) idToDate.set(id[1], date[1]);
  }
  const counts = new Map<string, number>();
  for (const m of html.matchAll(/<tool-tip\b[^>]*\sfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const date = idToDate.get(m[1]);
    if (!date) continue;
    const n = m[2].match(/^\s*([\d,]+|No) contributions?/);
    counts.set(date, !n || n[1] === "No" ? 0 : parseInt(n[1].replace(/,/g, ""), 10));
  }

  const today = new Date().toISOString().slice(0, 10);
  return [...idToDate.values()]
    .filter((d) => d.startsWith(`${year}-`) && d <= today)
    .sort()
    .map((date) => ({ date, count: counts.get(date) ?? 0 }));
}

type ApiUser = { login: string; name: string | null; followers: number };
type ApiRepo = {
  name: string;
  fork: boolean;
  language: string | null;
  description: string | null;
  stargazers_count: number;
  created_at: string;
  pushed_at: string;
};

async function fetchProfile(username: string) {
  try {
    const [uRes, rRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers: apiHeaders(),
        next: { revalidate: 3600 },
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed&type=owner`, {
        headers: apiHeaders(),
        next: { revalidate: 3600 },
      }),
    ]);
    if (uRes.status === 404) throw new WrapError(`We couldn't find a GitHub user called "${username}".`, 404);
    if (!uRes.ok || !rRes.ok) return null; // most likely rate-limited: carry on with calendar data only
    return { user: (await uRes.json()) as ApiUser, repos: (await rRes.json()) as ApiRepo[] };
  } catch (e) {
    if (e instanceof WrapError) throw e;
    return null;
  }
}

function longestStreak(days: Day[]) {
  let best: Wrap["longestStreak"] = null;
  let start = -1;
  days.forEach((d, i) => {
    if (d.count > 0) {
      if (start < 0) start = i;
      const len = i - start + 1;
      if (!best || len > best.length) best = { length: len, start: days[start].date, end: d.date };
    } else start = -1;
  });
  return best;
}

function pickPersona(w: Omit<Wrap, "persona">): Persona {
  const elapsed = Math.max(w.days.length, 1);
  const consistency = w.activeDays / elapsed;
  const burst = w.busiestDay && w.total ? w.busiestDay.count / w.total : 0;
  const streak = w.longestStreak?.length ?? 0;

  if (w.total === 0)
    return { title: "The Hibernator", blurb: "A quiet year on the graph. Somewhere, a big idea is loading." };
  if (consistency >= 0.7)
    return { title: "The Machine", blurb: "You showed up almost every single day. Your graph is a wall of green." };
  if (streak >= 30)
    return { title: "The Streak Keeper", blurb: `${streak} days without breaking the chain. Discipline looks good on you.` };
  if (w.weekendShare >= 0.35)
    return { title: "The Weekend Warrior", blurb: "Saturdays and Sundays are when you do your real building." };
  if (burst >= 0.08)
    return { title: "The Sprinter", blurb: "Long quiet stretches, then huge bursts. You ship in waves." };
  if (w.total >= 1000)
    return { title: "The Powerhouse", blurb: "Over a thousand contributions. That's a serious year of output." };
  if (consistency < 0.15)
    return { title: "The Drop-In", blurb: "You don't commit often, but when you do, you mean it." };
  return { title: "The Steady Shipper", blurb: "Not flashy, just reliable. Week after week, you kept things moving." };
}

export async function getWrap(rawUsername: string, year = defaultWrapYear()): Promise<Wrap> {
  const username = rawUsername.trim().replace(/^@/, "");
  if (!isValidUsername(username)) throw new WrapError("That doesn't look like a GitHub username.", 400);

  const [days, profile] = await Promise.all([fetchCalendar(username, year), fetchProfile(username)]);

  const monthly = Array(12).fill(0);
  const weekday = Array(7).fill(0);
  let total = 0;
  let activeDays = 0;
  let busiestDay: Day | null = null;
  for (const d of days) {
    total += d.count;
    if (d.count > 0) activeDays++;
    monthly[parseInt(d.date.slice(5, 7), 10) - 1] += d.count;
    weekday[new Date(`${d.date}T00:00:00Z`).getUTCDay()] += d.count;
    if (d.count > 0 && (!busiestDay || d.count > busiestDay.count)) busiestDay = d;
  }
  const maxMonth = Math.max(...monthly);
  const busiestMonth = maxMonth > 0 ? { month: monthly.indexOf(maxMonth), count: maxMonth } : null;
  const weekendShare = total ? (weekday[0] + weekday[6]) / total : 0;

  // Repo-derived stats
  const owned = (profile?.repos ?? []).filter((r) => !r.fork);
  const activeThisYear = owned.filter((r) => r.pushed_at.startsWith(`${year}`) || r.pushed_at > `${year}`);
  const langPool = activeThisYear.length ? activeThisYear : owned;
  const langCounts = new Map<string, number>();
  for (const r of langPool) if (r.language) langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
  const langTotal = [...langCounts.values()].reduce((a, b) => a + b, 0);
  const topLanguages = [...langCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, n]) => ({ name, pct: Math.round((n / langTotal) * 100) }));
  const topRepos = [...(activeThisYear.length ? activeThisYear : owned)]
    .sort((a, b) => b.stargazers_count - a.stargazers_count || b.pushed_at.localeCompare(a.pushed_at))
    .slice(0, 5)
    .map((r) => ({ name: r.name, stars: r.stargazers_count, language: r.language, description: r.description }));

  const base = {
    username: profile?.user.login ?? username,
    name: profile?.user.name || profile?.user.login || username,
    year,
    total,
    activeDays,
    days,
    monthly,
    weekday,
    busiestDay,
    busiestMonth,
    longestStreak: longestStreak(days),
    weekendShare,
    topLanguages,
    topRepos,
    reposCreated: owned.filter((r) => r.created_at.startsWith(`${year}`)).length,
    followers: profile?.user.followers ?? 0,
    totalStars: owned.reduce((s, r) => s + r.stargazers_count, 0),
    profileAvailable: !!profile,
  };
  return { ...base, persona: pickPersona(base) };
}
