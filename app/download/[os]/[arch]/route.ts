import { getReleases, type Arch, type OS } from "@/lib/releases";

// /download/windows/amd64          -> latest release asset (302 to GitHub's CDN)
// /download/windows/amd64?v=1.0.1  -> that specific release
export async function GET(req: Request, ctx: { params: Promise<{ os: string; arch: string }> }) {
  const { os, arch } = await ctx.params;
  const v = new URL(req.url).searchParams.get("v")?.replace(/^v/, "");
  const releases = await getReleases();
  const rel = v ? releases.find((r) => r.version === v) : releases[0];
  if (!rel) return new Response(`Version ${v} is not available`, { status: 404 });
  const a = rel.asset(os as OS, arch as Arch);
  if (!a) return new Response("No build for that OS/architecture", { status: 404 });
  return Response.redirect(a.url, 302);
}
