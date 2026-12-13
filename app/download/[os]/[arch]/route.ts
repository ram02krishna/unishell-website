import { getReleases, type Arch, type OS } from "@/lib/releases";

const VALID_OS = new Set<OS>(["windows", "darwin", "linux"]);
const VALID_ARCH = new Set<Arch>(["amd64", "arm64"]);

// /download/windows/amd64          -> latest release asset (302 to GitHub's CDN)
// /download/windows/amd64?v=1.0.1  -> that specific release
export async function GET(req: Request, ctx: { params: Promise<{ os: string; arch: string }> }) {
  const { os, arch } = await ctx.params;
  if (!VALID_OS.has(os as OS) || !VALID_ARCH.has(arch as Arch)) {
    return new Response("No build for that OS/architecture", { status: 404 });
  }
  const v = new URL(req.url).searchParams.get("v")?.replace(/^v/, "");
  const releases = await getReleases();
  const rel = v ? releases.find((r) => r.version === v) : releases[0];
  if (!rel) return new Response("Requested version is not available", { status: 404 });
  const a = rel.asset(os as OS, arch as Arch);
  if (!a) return new Response("No build for that OS/architecture", { status: 404 });
  return new Response(null, {
    status: 302,
    headers: {
      Location: a.url,
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
