"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UsernameForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const u = value.trim().replace(/^@/, "").replace(/^https?:\/\/github\.com\//, "").split("/")[0];
    if (!u) return;
    setBusy(true);
    router.push(`/${encodeURIComponent(u)}`);
  }

  return (
    <form className={`uform${compact ? " compact" : ""}`} onSubmit={submit}>
      <label className="uform-field">
        <span className="uform-prefix">github.com/</span>
        <input
          autoFocus={!compact}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="username"
          aria-label="GitHub username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
      </label>
      <button type="submit" disabled={busy || !value.trim()}>
        {busy ? "Unwrapping…" : "Unwrap"}
      </button>
    </form>
  );
}
