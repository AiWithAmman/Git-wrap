import { getWrap, WrapError } from "@/lib/github";
import { parseYear } from "@/lib/year";

// JSON version of a wrap, handy for debugging or other clients.
export async function GET(req: Request, ctx: { params: Promise<{ username: string }> }) {
  const { username } = await ctx.params;
  try {
    const year = parseYear(new URL(req.url).searchParams.get("year"));
    return Response.json(await getWrap(username, year));
  } catch (e) {
    // Only show messages we wrote ourselves; unexpected errors stay generic.
    const status = e instanceof WrapError ? e.status : 500;
    const message = e instanceof WrapError ? e.message : "Something went wrong";
    return Response.json({ error: message }, { status });
  }
}
