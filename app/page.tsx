import Terminal from "@/components/Terminal";
import Downloads from "@/components/Downloads";
import { getRelease, REPO } from "@/lib/releases";

const GH = `https://github.com/${REPO}`;

const FEATURES = [
  { t: "39 native builtins", d: "ls, cat, cp, mv, rm, grep, find, sort, ps, kill, df and more, written in Go. Same flags and output on every OS, with / paths and \\n line endings.", w: 2 },
  { t: "Keep your muscle memory", d: "Mix Bash, cmd and PowerShell, even in one pipeline. Run explain dir /a to see the equivalent in every dialect.", code: "explain dir /a" },
  { t: "Real scripting", d: "if, for, while, functions and .ush script files, plus $(...) substitution and ~/.unishrc.", code: "unishell examples/platform_check.ush" },
  { t: "Made for daily use", d: "Persistent history with Ctrl-R, syntax highlighting, tab completion in all three dialects, and native PTY and ConPTY so vim, ssh and top just work.", w: 2 },
  { t: "Plugins and SSH", d: "Extend it in any language with unishell-<name> JSON-RPC plugins. Run remote user@host with strict known_hosts checks and automatic OS translation." },
  { t: "Safety guard", d: "Warns before recursive deletes like rm -rf / or Remove-Item -Recurse -Force ~ in any dialect." },
];

const STARTERS = [
  "grep -c and grep -q flags",
  "sort -k column sorting",
  "Translate PowerShell Test-Path to test",
  "unishell --version flag",
  "{time} placeholder in UNISHELL_PROMPT",
];

export default async function Home() {
  const rel = await getRelease();
  return (
    <>
      <header className="nav">
        <a href="#" className="logo">UniShell</a>
        <nav>
          <a href="#features">Features</a>
          <a href="#download">Download</a>
          <a href="#contribute">Contribute</a>
          <a href={GH} className="pill">GitHub</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div>
            <h1>One shell for every operating system.</h1>
            <p className="lead">
              Type Bash, Windows cmd or PowerShell commands on Windows, macOS and Linux. UniShell gives you identical output and pipeline behavior everywhere.
            </p>
            <div className="cta">
              <a className="btn" href="#download">Download v{rel.version}</a>
              <a className="btn ghost" href={GH}>View source</a>
            </div>
            <p className="meta">Free and open source (MIT). One static binary, no dependencies.</p>
          </div>
          <Terminal />
        </section>

        <section className="speed" aria-label="Benchmarks">
          {[
            { t: "Startup on Windows", u: 16.78, o: 205.86, ol: "PowerShell 5.1" },
            { t: "40,000-line pipeline", u: 34.12, o: 756.36, ol: "PowerShell" },
          ].map((b) => (
            <div key={b.t}>
              <h3>{b.t}</h3>
              <div className="bar"><i style={{ width: `${Math.max(2, (b.u / b.o) * 100)}%` }} /><span>UniShell {b.u} ms</span></div>
              <div className="bar o"><i style={{ width: "100%" }} /><span>{b.ol} {b.o} ms</span></div>
            </div>
          ))}
          <p className="note">Median times from the project's own benchmarks on a Windows laptop. Methodology is in docs/benchmarks.md.</p>
        </section>

        <section id="features" className="sec">
          <h2>Everything you already type, working everywhere</h2>
          <div className="grid">
            {FEATURES.map((f) => (
              <article key={f.t} className={f.w ? "span2" : ""}>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
                {f.code && <code>{f.code}</code>}
              </article>
            ))}
          </div>
        </section>

        <section id="download" className="sec dark">
          <h2>Download UniShell</h2>
          <p className="lead">Pick your system. Downloads come straight from the latest release.</p>
          <Downloads version={rel.version} assets={rel.assets} checksumsUrl={rel.checksumsUrl} />
        </section>

        <section id="contribute" className="sec">
          <h2>Help build UniShell</h2>
          <p className="lead">Contributions of any size are welcome: new builtins, dialect translations, tests, docs and bug reports.</p>
          <div className="two">
            <div className="cmd">
              <div className="cmd-h"><span>Get set up</span></div>
              <pre>{`git clone ${GH}.git\ncd unishell\ngit checkout -b feat/my-change\n\ngo vet ./...\ngo build ./...\ngo test -race ./...`}</pre>
            </div>
            <div>
              <h3 className="h3">Good first issues</h3>
              <ul className="list">{STARTERS.map((s) => <li key={s}>{s}</li>)}</ul>
              <p className="note">Use Conventional Commits (feat, fix, docs) and keep builtins writing through builtins.IO so behavior stays identical on every OS.</p>
              <div className="cta">
                <a className="btn" href={`${GH}/issues?q=is%3Aopen+label%3A%22good+first+issue%22`}>Browse issues</a>
                <a className="btn ghost" href={`${GH}/blob/main/CONTRIBUTING.md`}>Contributing guide</a>
                <a className="btn ghost" href={`${GH}/issues/new/choose`}>Report a bug</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <span>UniShell v{rel.version} · MIT License · Built with Go</span>
        <span>
          <a href={`${GH}/blob/main/docs/architecture.md`}>Architecture</a>
          <a href={`${GH}/blob/main/CHANGELOG.md`}>Changelog</a>
          <a href={`${GH}/releases`}>All releases</a>
          <a href={GH}>GitHub</a>
        </span>
      </footer>
    </>
  );
}
