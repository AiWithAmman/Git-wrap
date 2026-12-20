import type { Ref } from "react";
import type { Wrap } from "@/lib/github";
import { PixelNumber, Skyline } from "./Pixels";

export default function ShareCard({ wrap, ref }: { wrap: Wrap; ref?: Ref<HTMLDivElement> }) {
  const stats: [string, string][] = [
    ["Active days", wrap.activeDays.toLocaleString("en-US")],
    ["Best streak", wrap.longestStreak ? `${wrap.longestStreak.length} ${wrap.longestStreak.length === 1 ? "day" : "days"}` : "—"],
    ["Top language", wrap.topLanguages[0]?.name ?? "—"],
    ["Top repo", wrap.topRepos[0]?.name ?? "—"],
  ];

  return (
    <div className="card" ref={ref}>
      <div className="card-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/avatar/${wrap.username}`} alt="" />
        <div>
          <b>@{wrap.username}</b>
          <small>{wrap.persona.title}</small>
        </div>
        <span className="card-year mono">{wrap.year}</span>
      </div>
      <div className="card-total">
        <PixelNumber value={wrap.total} max={13} width={272} />
        <small>contributions</small>
      </div>
      <div className="card-stats">
        {stats.map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <div className="card-sky">
        <Skyline days={wrap.days} rows={6} />
      </div>
      <div className="card-foot">
        <span>git wrap</span>
      </div>
    </div>
  );
}
