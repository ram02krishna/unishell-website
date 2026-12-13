export const REPO = "ram02krishna/unishell";
export type OS = "windows" | "darwin" | "linux";
export type Arch = "amd64" | "arm64";
export type Asset = { os: OS; arch: Arch; name: string; url: string; size?: number };
export type Release = {
  tag: string;
  version: string;
  date?: string;
  assets: Asset[];
  checksumsUrl: string;
  asset: (os: OS, arch: Arch) => Asset | undefined;
};

const RE = /^unishell_.+_(linux|darwin|windows)_(amd64|arm64)\.(zip|tar\.gz)$/;
// Used only if the GitHub API is unreachable. Newest first.
const FALLBACK_VERSIONS = ["1.1.0", "1.0.1", "1.0.0"];

function build(tag: string, raw: { name: string; url: string; size?: number }[], date?: string): Release {
  const assets: Asset[] = [];
  for (const r of raw) {
    const m = RE.exec(r.name);
    if (m) assets.push({ os: m[1] as OS, arch: m[2] as Arch, ...r });
  }
  const dl = `https://github.com/${REPO}/releases/download/${tag}`;
  const sums = raw.find((r) => r.name === "checksums.txt");
  return {
    tag,
    version: tag.replace(/^v/, ""),
    date,
    assets,
    checksumsUrl: sums?.url ?? `${dl}/checksums.txt`,
    asset: (os, arch) => assets.find((a) => a.os === os && a.arch === arch),
  };
}

/** Newest first. Compares 1.10.0 above 1.9.0, unlike a string sort. */
function byVersionDesc(a: Release, b: Release): number {
  const pa = a.version.split(".").map((n) => parseInt(n, 10) || 0);
  const pb = b.version.split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pb[i] ?? 0) - (pa[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

function fallback(): Release[] {
  return FALLBACK_VERSIONS.map((v) => {
    const tag = `v${v}`;
    const names = (["windows", "darwin", "linux"] as OS[]).flatMap((os) =>
      (["amd64", "arm64"] as Arch[]).map((a) => `unishell_${v}_${os}_${a}.${os === "windows" ? "zip" : "tar.gz"}`),
    );
    return build(tag, names.map((name) => ({ name, url: `https://github.com/${REPO}/releases/download/${tag}/${name}` })));
  });
}

/**
 * Every published GitHub release that has downloadable binaries, newest first, cached for 10 minutes.
 * New releases appear automatically. Source-only tags (v0.1.0, v0.2.0) have no binaries and are skipped.
 */
export async function getReleases(): Promise<Release[]> {
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "unishell-website",
    };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, {
      headers,
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(String(res.status));
    const list: any[] = await res.json();
    const rels = list
      .filter((j) => !j.draft && !j.prerelease)
      .map((j) => build(j.tag_name, (j.assets ?? []).map((a: any) => ({ name: a.name, url: a.browser_download_url, size: a.size })), j.published_at))
      .filter((r) => r.assets.length)
      .sort(byVersionDesc);
    return rels.length ? rels : fallback();
  } catch {
    return fallback();
  }
}

/** The latest release. */
export async function getRelease(): Promise<Release> {
  return (await getReleases())[0];
}
