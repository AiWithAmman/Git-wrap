import type { Metadata } from "next";
import Link from "next/link";
import Story from "@/components/Story";
import UsernameForm from "@/components/UsernameForm";
import { getWrap, isValidUsername, WrapError } from "@/lib/github";
import { parseYear } from "@/lib/year";

// A malformed URL like /%E0%A4 would make decodeURIComponent throw.
function safeDecode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

type Props = {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ year?: string | string[] }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { username } = await params;
  const year = parseYear((await searchParams).year);
  const u = safeDecode(username).replace(/^@/, "");
  // Only echo real usernames into the page title, never arbitrary text from the URL.
  if (!isValidUsername(u)) return { title: "Git Wrap" };
  return {
    title: `@${u}'s ${year} on GitHub · Git Wrap`,
    description: `See @${u}'s year in review: contributions, streaks, languages and top repos.`,
  };
}

export default async function WrapPage({ params, searchParams }: Props) {
  const { username } = await params;
  const year = parseYear((await searchParams).year);
  try {
    const wrap = await getWrap(safeDecode(username), year);
    return <Story wrap={wrap} />;
  } catch (e) {
    const message = e instanceof WrapError ? e.message : "Something went wrong while fetching that profile.";
    return (
      <main className="landing">
        <div className="landing-copy">
          <p className="kicker">Hmm.</p>
          <h1 className="display small">{message}</h1>
          <p className="body">Check the spelling and try again.</p>
          <UsernameForm />
          <Link className="textlink" href="/">
            ← Back home
          </Link>
        </div>
      </main>
    );
  }
}
