export default function Loading() {
  return (
    <main className="loading">
      <div className="loading-squares" aria-hidden>
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} style={{ animationDelay: `${i * 110}ms` }} />
        ))}
      </div>
      <p className="kicker">Counting your green squares…</p>
    </main>
  );
}
