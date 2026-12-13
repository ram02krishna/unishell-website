"use client";
import { useEffect, useState } from "react";
import type { Asset, OS } from "@/lib/releases";

const OSES: { id: OS; label: string; ext: string }[] = [
  { id: "windows", label: "Windows", ext: ".zip" },
  { id: "darwin", label: "macOS", ext: ".tar.gz" },
  { id: "linux", label: "Linux", ext: ".tar.gz" },
];
const ARCH = { amd64: "x64 (Intel / AMD)", arm64: "ARM64" } as const;
const GO = "go install github.com/ram02krishna/unishell/cmd/unishell@latest";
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

function Copy({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button className="copy" onClick={() => navigator.clipboard.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1500); })}>
      {ok ? "Copied" : "Copy"}
    </button>
  );
}

export default function Downloads({ version, assets, checksumsUrl }: { version: string; assets: Asset[]; checksumsUrl: string }) {
  const [os, setOs] = useState<OS>("windows");
  useEffect(() => {
    const u = navigator.userAgent;
    setOs(/Win/i.test(u) ? "windows" : /Mac/i.test(u) ? "darwin" : "linux");
  }, []);
  const list = assets.filter((a) => a.os === os);
  const ext = OSES.find((x) => x.id === os)!.ext;

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Operating system">
        {OSES.map((x) => (
          <button key={x.id} role="tab" aria-selected={os === x.id} onClick={() => setOs(x.id)}>{x.label}</button>
        ))}
      </div>
      <div className="dl-grid">
        {list.map((a) => (
          <a key={a.name} className="dl" href={`/download/${a.os}/${a.arch}`} download>
            <span className="dl-t">Download for {OSES.find((x) => x.id === os)!.label}</span>
            <span className="dl-a">{ARCH[a.arch]}</span>
            <span className="dl-f">{a.name}{a.size ? ` · ${(a.size / 1048576).toFixed(1)} MB` : ""}</span>
          </a>
        ))}
      </div>
      <p className="note">
        Version {version}, a single static binary ({ext} archive with README and license). Verify it against{" "}
        <a href={checksumsUrl}>checksums.txt</a> (SHA-256). Unzip, then put <code>{os === "windows" ? "unishell.exe" : "unishell"}</code> on your PATH.
      </p>
      <h3 className="h3">Or install from the command line</h3>
      {[...INSTALL[os], { title: "With Go", cmd: GO }].map((i) => (
        <div className="cmd" key={i.title}>
          <div className="cmd-h"><span>{i.title}</span><Copy text={i.cmd} /></div>
          <pre>{i.cmd}</pre>
        </div>
      ))}
    </div>
  );
}
