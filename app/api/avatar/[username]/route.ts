import { isValidUsername } from "@/lib/github";

// Same-origin avatar proxy, so the share card can be exported to PNG without CORS issues.
export async function GET(_req: Request, ctx: { params: Promise<{ username: string }> }) {
  const { username } = await ctx.params;
  if (!isValidUsername(username)) return new Response("Bad username", { status: 400 });
  const res = await fetch(`https://github.com/${username}.png?size=240`, { next: { revalidate: 86400 } });
  const type = res.headers.get("Content-Type") ?? "";
  // Only ever serve images from this route, whatever comes back upstream.
  if (!res.ok || !type.startsWith("image/")) return new Response("Not found", { status: 404 });
  return new Response(res.body, {
    headers: {
      "Content-Type": type,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
