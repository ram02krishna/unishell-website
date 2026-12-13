export const REPO = "ram02krishna/unishell";
export type OS = "windows" | "darwin" | "linux";
export type Arch = "amd64" | "arm64";
export type Asset = { os: OS; arch: Arch; name: string; url: string; size?: number };
export type Release = { version: string; asset: (os: OS, arch: Arch) => Asset | undefined; assets: Asset[]; checksumsUrl: string };

const RE = /^unishell_.+_(linux|darwin|windows)_(amd64|arm64)\.(zip|tar\.gz)$/;
const FALLBACK_TAG = "v1.0.0"; // used only if the GitHub API is unreachable

function build(tag: string, raw: { name: string; url: string; size?: number }[]): Release {
  const assets: Asset[] = [];
  for (const r of raw) {
    const m = RE.exec(r.name);
    if (m) assets.push({ os: m[1] as OS, arch: m[2] as Arch, ...r });
  }
  const dl = `https://github.com/${REPO}/releases/download/${tag}`;
  const sums = raw.find((r) => r.name === "checksums.txt");
  return {
    version: tag.replace(/^v/, ""),
    assets,
    checksumsUrl: sums?.url ?? `${dl}/checksums.txt`,
    asset: (os, arch) => assets.find((a) => a.os === os && a.arch === arch),
  };
}

function fallback(): Release {
  const v = FALLBACK_TAG.replace(/^v/, "");
  const names = (["windows", "darwin", "linux"] as OS[]).flatMap((os) =>
    (["amd64", "arm64"] as Arch[]).map((a) => `unishell_${v}_${os}_${a}.${os === "windows" ? "zip" : "tar.gz"}`),
  );
  return build(FALLBACK_TAG, names.map((name) => ({ name, url: `https://github.com/${REPO}/releases/download/${FALLBACK_TAG}/${name}` })));
}

/** Latest GitHub release, cached for 10 minutes. New releases appear automatically. */
export async function getRelease(): Promise<Release> {
  try {
    const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers, next: { revalidate: 600 } });
    if (!res.ok) throw new Error(String(res.status));
    const j = await res.json();
    const rel = build(j.tag_name, j.assets.map((a: any) => ({ name: a.name, url: a.browser_download_url, size: a.size })));
    return rel.assets.length ? rel : fallback();
  } catch {
    return fallback();
  }
}
