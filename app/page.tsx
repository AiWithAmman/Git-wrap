import { PixelNumber } from "@/components/Pixels";
import UsernameForm from "@/components/UsernameForm";
import { defaultWrapYear } from "@/lib/year";

// Re-render hourly so the year shown here rolls over without a redeploy.
export const revalidate = 3600;

export default function Home() {
  const year = defaultWrapYear();
  return (
    <main className="landing">
      <PixelNumber value={String(year)} max={22} width={360} />
      <div className="landing-copy">
        <h1 className="display">Your year on GitHub, square by square.</h1>
        <p className="body">
          Type any GitHub username to see their {year}: contributions, streaks, busiest days, top languages and repos.
          No sign-in.
        </p>
        <UsernameForm />
      </div>
      <footer className="footer">
        An unofficial fan project made for fun. Not affiliated with or endorsed by GitHub. Uses public data only.
      </footer>
    </main>
  );
}
