import { getRelease, type Arch, type OS } from "@/lib/releases";

// /download/windows/amd64 -> latest release asset (302 to GitHub's CDN)
export async function GET(_: Request, ctx: { params: Promise<{ os: string; arch: string }> }) {
  const { os, arch } = await ctx.params;
  const rel = await getRelease();
  const a = rel.asset(os as OS, arch as Arch);
  if (!a) return new Response("No build for that OS/architecture", { status: 404 });
  return Response.redirect(a.url, 302);
}
