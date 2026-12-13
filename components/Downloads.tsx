"use client";
import { useEffect, useState } from "react";
import type { Asset, OS } from "@/lib/releases";
import type { Item } from "@/lib/changelog";
import Cmd from "@/components/Cmd";

export type VersionView = {
  version: string;
  isLatest: boolean;
  date?: string;
  summary?: string;
  hasNotes: boolean;
  added: Item[];
  fixed: Item[];
  assets: Asset[];
  checksumsUrl: string;
  notesUrl: string;
};

const OSES: { id: OS; label: string; ext: string }[] = [
  { id: "windows", label: "Windows", ext: ".zip" },
  { id: "darwin", label: "macOS", ext: ".tar.gz" },
  { id: "linux", label: "Linux", ext: ".tar.gz" },
];
const ARCH = { amd64: "x64 (Intel / AMD)", arm64: "ARM64" } as const;
const MOD = "github.com/ram02krishna/unishell/cmd/unishell";
const RAW = "https://raw.githubusercontent.com/ram02krishna/unishell/main/scripts";
const INSTALL: Record<OS, { title: string; cmd: string }[]> = {
  windows: [
    { title: "PowerShell (SHA-256 verified)", cmd: `irm ${RAW}/install.ps1 | iex` },
    { title: "Scoop", cmd: "scoop bucket add unishell https://github.com/ram02krishna/unishell\nscoop install unishell/unishell" },
  ],
  darwin: [
    { title: "Shell script (SHA-256 verified)", cmd: `curl -fsSL ${RAW}/install.sh | sh` },
    { title: "Homebrew", cmd: "brew tap ram02krishna/unishell https://github.com/ram02krishna/unishell\nbrew install --HEAD ram02krishna/unishell/unishell" },
  ],
  linux: [
    { title: "Shell script (SHA-256 verified)", cmd: `curl -fsSL ${RAW}/install.sh | sh` },
    { title: "Homebrew", cmd: "brew tap ram02krishna/unishell https://github.com/ram02krishna/unishell\nbrew install --HEAD ram02krishna/unishell/unishell" },
  ],
};

// Fixed locale and UTC so server and browser render the same text.
const fmt = (d?: string) =>
  d ? new Date(d.slice(0, 10) + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";

function NotesCard({ title, items, empty }: { title: string; items: Item[]; empty: string }) {
  return (
    <section>
      <h4>{title}</h4>
      {items.length ? (
        <ul>{items.map((i) => <li key={i.t}><b>{i.t}</b>{i.d}</li>)}</ul>
      ) : (
        <p className="none">{empty}</p>
      )}
    </section>
  );
}

export default function Downloads({ versions, earlier, changelogUrl }: { versions: VersionView[]; earlier: string; changelogUrl: string }) {
  const [os, setOs] = useState<OS>("windows");
  const [vi, setVi] = useState(0);
  useEffect(() => {
    const u = navigator.userAgent;
    setOs(/Win/i.test(u) ? "windows" : /Mac/i.test(u) ? "darwin" : "linux");
  }, []);

  const v = versions[vi];
  const tag = `v${v.version}`;
  const osLabel = OSES.find((x) => x.id === os)!.label;
  const ext = OSES.find((x) => x.id === os)!.ext;
  const list = v.assets.filter((a) => a.os === os);
  const qs = v.isLatest ? "" : `?v=${v.version}`;

  // Older releases pin the version. Scoop does this with name@version, which it builds from the manifest's autoupdate block.
  // The Homebrew formula only builds the repo's main branch, so it can't be pinned and is left out for older releases.
  const cmds = v.isLatest
    ? [...INSTALL[os], { title: "With Go", cmd: `go install ${MOD}@latest` }]
    : [
        os === "windows"
          ? { title: `PowerShell, pinned to ${tag} (SHA-256 verified)`, cmd: `& ([scriptblock]::Create((irm ${RAW}/install.ps1))) -Version ${tag}` }
          : { title: `Shell script, pinned to ${tag} (SHA-256 verified)`, cmd: `curl -fsSL ${RAW}/install.sh | sh -s -- --version ${tag}` },
        ...(os === "windows"
          ? [{ title: `Scoop, pinned to ${tag}`, cmd: `scoop bucket add unishell https://github.com/ram02krishna/unishell\nscoop install unishell/unishell@${v.version}` }]
          : []),
        { title: `With Go, pinned to ${tag}`, cmd: `go install ${MOD}@${tag}` },
      ];

  return (
    <div>
      <div className="vers" role="group" aria-label="Version">
        {versions.map((x, i) => (
          <button key={x.version} className="ver" aria-pressed={i === vi} onClick={() => setVi(i)}>
            <span className="ver-h"><b>v{x.version}</b>{x.isLatest && <i className="badge">Latest</i>}</span>
            {x.date && <span className="ver-d">{fmt(x.date)}</span>}
            {x.summary && <span className="ver-s">{x.summary}</span>}
          </button>
        ))}
      </div>

      <div className="tabs" role="tablist" aria-label="Operating system">
        {OSES.map((x) => (
          <button key={x.id} role="tab" aria-selected={os === x.id} onClick={() => setOs(x.id)}>{x.label}</button>
        ))}
      </div>
      <div className="dl-grid">
        {list.map((a) => (
          <a key={a.name} className="dl" href={`/download/${a.os}/${a.arch}${qs}`} download>
            <span className="dl-t">Download {tag} for {osLabel}</span>
            <span className="dl-a">{ARCH[a.arch]}</span>
            <span className="dl-f">{a.name}{a.size ? ` · ${(a.size / 1048576).toFixed(1)} MB` : ""}</span>
          </a>
        ))}
      </div>
      <p className="note">
        Version {v.version}, a single static binary ({ext} archive with README and license). Verify it against{" "}
        <a href={v.checksumsUrl}>checksums.txt</a> (SHA-256). Unzip, then put <code>{os === "windows" ? "unishell.exe" : "unishell"}</code> on your PATH. If the download is blocked or resets, use one of the commands below instead.
        {!v.isLatest && <> This is an older release; most people should pick the latest.</>}
      </p>

      <h3 className="h3">What&rsquo;s in {tag}</h3>
      {v.hasNotes ? (
        <div className="notes">
          <NotesCard title="Added" items={v.added} empty="Nothing new was added in this release." />
          <NotesCard title="Fixed" items={v.fixed} empty="No fixes were listed for this release." />
        </div>
      ) : (
        <p className="note">Notes for this version aren&rsquo;t on the site yet. <a href={v.notesUrl}>Read them on GitHub</a>.</p>
      )}
      <p className="note">
        {earlier} <a href={v.notesUrl}>Release page for {tag}</a> &middot; <a href={changelogUrl}>Full changelog</a>
      </p>

      <h3 className="h3">Or install from the command line</h3>
      {cmds.map((i) => <Cmd key={i.title} title={i.title} cmd={i.cmd} />)}
    </div>
  );
}
