"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Arch, Asset, OS } from "@/lib/releases";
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

// Plain-language names for each build. "rec" marks the one most people on that system need.
const ARCH: Record<OS, Record<Arch, { label: string; rec?: boolean }>> = {
  windows: { amd64: { label: "x64 (Intel or AMD)", rec: true }, arm64: { label: "ARM64 (Snapdragon and other ARM PCs)" } },
  darwin: { arm64: { label: "Apple Silicon (M1 and later)", rec: true }, amd64: { label: "Intel Mac" } },
  linux: { amd64: { label: "x64 (Intel or AMD)", rec: true }, arm64: { label: "ARM64 (Raspberry Pi, AWS Graviton)" } },
};
const WHICH: Record<OS, string> = {
  windows: "Not sure which to pick? Open Settings, then System, then About. “System type” says x64 or ARM.",
  darwin: "Not sure which to pick? Choose Apple menu, then About This Mac. A chip name starting with Apple M means Apple Silicon.",
  linux: "Not sure which to pick? Run uname -m in a terminal. x86_64 means x64, and aarch64 means ARM64.",
};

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
  const [mobile, setMobile] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const u = navigator.userAgent;
    setMobile(/Android|iPhone|iPad|iPod/i.test(u));
    setOs(/Win/i.test(u) ? "windows" : /Mac/i.test(u) ? "darwin" : "linux");
  }, []);

  // Arrow keys move between the system tabs, as a tab list should.
  const onTabKey = (e: KeyboardEvent) => {
    const i = OSES.findIndex((x) => x.id === os);
    const n = e.key === "ArrowRight" ? (i + 1) % OSES.length : e.key === "ArrowLeft" ? (i + OSES.length - 1) % OSES.length : -1;
    if (n < 0) return;
    e.preventDefault();
    setOs(OSES[n].id);
    tabs.current[n]?.focus();
  };

  const v = versions[vi];
  const tag = `v${v.version}`;
  const { label: osLabel, ext } = OSES.find((x) => x.id === os)!;
  // Recommended build first.
  const list = v.assets
    .filter((a) => a.os === os)
    .sort((a, b) => Number(!!ARCH[os][b.arch].rec) - Number(!!ARCH[os][a.arch].rec));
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

  // Unpack and verify commands for the recommended build.
  const f = list[0]?.name;
  const unpack = !f ? "" : os === "windows" ? `Expand-Archive .\\${f} -DestinationPath .\\unishell` : `mkdir -p unishell && tar -xzf ${f} -C unishell`;
  const verify = !f
    ? ""
    : os === "windows"
      ? `Invoke-WebRequest ${v.checksumsUrl} -OutFile checksums.txt\nGet-FileHash .\\${f} -Algorithm SHA256\nSelect-String ${f} checksums.txt`
      : `curl -fsSLO ${v.checksumsUrl}\ngrep ${f} checksums.txt | ${os === "darwin" ? "shasum -a 256" : "sha256sum"} -c`;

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

      <div className="tabs" role="tablist" aria-label="Operating system" onKeyDown={onTabKey}>
        {OSES.map((x, i) => (
          <button
            key={x.id}
            id={`os-${x.id}`}
            ref={(el) => { tabs.current[i] = el; }}
            role="tab"
            aria-selected={os === x.id}
            aria-controls="dl-panel"
            tabIndex={os === x.id ? 0 : -1}
            onClick={() => setOs(x.id)}
          >
            {x.label}
          </button>
        ))}
      </div>
      {mobile && <p className="note">UniShell runs on desktop computers. Open this page on your Windows, macOS or Linux machine to download it.</p>}

      <div id="dl-panel" role="tabpanel" aria-labelledby={`os-${os}`}>
        <div className="dlwrap">
          <div>
            <h3 className="h3">Download {tag} for {osLabel}</h3>
            <div className="dlist">
              {list.map((a) => {
                const m = ARCH[os][a.arch];
                return (
                  <a key={a.name} className={`dl${m.rec ? " rec" : ""}`} href={`/download/${a.os}/${a.arch}${qs}`} download>
                    <span className="dl-a">{m.label}{m.rec && <i className="rec-tag">Recommended</i>}</span>
                    <span className="dl-go">Download{a.size ? <small>{(a.size / 1048576).toFixed(1)} MB</small> : null}</span>
                    <span className="dl-f">{a.name}</span>
                  </a>
                );
              })}
            </div>
            <p className="note">{WHICH[os]}</p>
            <p className="note">
              Each download is a single static binary in a {ext} archive, with the README and license. {!v.isLatest && "This is an older release, so most people should pick the latest. "}
              If a download is blocked or resets, use a command instead.
            </p>
          </div>

          <div>
            <h3 className="h3">Or install with a command</h3>
            {cmds.map((i) => <Cmd key={i.title} title={i.title} cmd={i.cmd} />)}
            {!v.isLatest && os !== "windows" && <p className="note">Homebrew always installs the current main branch, so it isn’t listed for older releases.</p>}
          </div>
        </div>

        {f && (
          <details className="vf">
            <summary>Unpack and verify the download</summary>
            <p className="note">
              Run these in the folder you downloaded to. They use the recommended build, so swap in your file name if you chose the other one. Every file is listed with its SHA-256 hash in{" "}
              <a href={v.checksumsUrl}>checksums.txt</a>.
            </p>
            <Cmd title="Verify (the hashes must match)" cmd={verify} />
            <Cmd title="Unpack" cmd={unpack} />
            <p className="note">
              Then put <code>{os === "windows" ? "unishell.exe" : "unishell"}</code> on your PATH.
            </p>
          </details>
        )}
      </div>

      <h3 className="h3">What’s in {tag}</h3>
      {v.hasNotes ? (
        <div className="notes">
          <NotesCard title="Added" items={v.added} empty="Nothing new was added in this release." />
          <NotesCard title="Fixed" items={v.fixed} empty="No fixes were listed for this release." />
        </div>
      ) : (
        <p className="note">Notes for this version aren’t on the site yet. <a href={v.notesUrl}>Read them on GitHub</a>.</p>
      )}
      <p className="note">
        {earlier} <a href={v.notesUrl}>Release page for {tag}</a> &middot; <a href={changelogUrl}>Full changelog</a>
      </p>
    </div>
  );
}
