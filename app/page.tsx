import Terminal from "@/components/Terminal";
import Downloads, { type VersionView } from "@/components/Downloads";
import Cmd from "@/components/Cmd";
import { getReleases, REPO } from "@/lib/releases";
import { NOTES, EARLIER } from "@/lib/changelog";

export const revalidate = 600;

const GH = `https://github.com/${REPO}`;

// Same job, three ways to type it. Taken from the command translation table in the README.
const SAME = [
  { task: "List files", bash: "ls -a -R", cmd: "dir /a /s", ps: "Get-ChildItem -Force -Recurse" },
  { task: "Show a file", bash: "cat file.txt", cmd: "type file.txt", ps: "Get-Content file.txt" },
  { task: "Copy files", bash: "cp -r src dst", cmd: "copy src dst", ps: "Copy-Item -Recurse src dst" },
  { task: "Delete a folder", bash: "rm -rf dir", cmd: "del /s /q dir", ps: "Remove-Item -Recurse -Force dir" },
  { task: "Search text", bash: "grep -in pat file", cmd: "findstr /i /n pat file", ps: "Select-String -Pattern pat file" },
  { task: "List processes", bash: "ps", cmd: "tasklist", ps: "Get-Process" },
];

const FEATURES = [
  { t: "Keep the commands you already know", d: "Type ls -al, dir /a or Get-ChildItem -Force, whichever you remember. UniShell understands all three, even mixed in a single pipeline.", w: 2 },
  { t: "The same result on every OS", d: "88 built-in commands, written in Go, behave the same on Windows, macOS and Linux: the same flags, the same output, forward-slash paths and matching line endings. No more GNU versus BSD surprises." },
  { t: "Learn the other shells as you go", d: "Put explain in front of any command to see its Bash, cmd and PowerShell equivalents. Handy when you move between machines or help someone else.", code: "explain dir /a" },
  { t: "Comfortable for everyday work", d: "Searchable history with Ctrl-R, syntax highlighting, tab completion in all three dialects and your current Git branch in the prompt. Interactive programs like vim, ssh and top work as they should.", w: 2 },
  { t: "Scripts that run anywhere", d: "Write .ush scripts with if, for, while and functions, then run the same file on any OS. Check $UNISHELL_OS when you need to branch by system.", code: "unishell examples/platform_check.ush" },
  { t: "A safety net for deletes", d: "UniShell asks before recursive deletes like rm -rf / or Remove-Item -Recurse -Force ~, in any dialect. Set UNISHELL_SAFETY=0 if you want it off." },
  { t: "Reach remote machines", d: "Run remote user@host to connect over SSH. UniShell checks the host against your known_hosts file and translates your commands for the remote system.", code: "remote user@host" },
];

// Open starter tasks, from docs/good-first-issues.md. Each is small and lives in one or two files.
const STARTERS = [
  { t: "grep -c and grep -q flags", f: "internal/builtins/grep.go" },
  { t: "sort -k column sorting", f: "internal/builtins/sort.go" },
  { t: "wc -m character counting", f: "internal/builtins/wc.go" },
  { t: "head and tail -q / -v header flags", f: "internal/builtins/head.go, tail.go" },
  { t: "Translate PowerShell Test-Path to test", f: "internal/dialect, internal/translate" },
  { t: "unishell --version flag", f: "cmd/unishell/main.go" },
];

const RUN = `# Start the interactive shell
unishell

# Run one command and exit
unishell -c "cat README.md | grep -i shell | wc -l"

# Run a script
unishell examples/platform_check.ush`;

const TRY = `ls -al
dir /a
Get-ChildItem -Force
explain dir /a`;

const SETUP = `git clone ${GH}.git
cd unishell
git checkout -b feat/my-change

go run ./cmd/unishell   # try your change
go vet ./...
go build ./...
go test -race ./...     # use go test ./... on Windows`;

export default async function Home() {
  const releases = await getReleases();
  const rel = releases[0];
  const versions: VersionView[] = releases.map((r, i) => {
    const n = NOTES[r.version];
    return {
      version: r.version,
      isLatest: i === 0,
      date: n?.date ?? r.date,
      summary: n?.summary,
      hasNotes: !!n,
      added: n?.added ?? [],
      fixed: n?.fixed ?? [],
      assets: r.assets,
      checksumsUrl: r.checksumsUrl,
      notesUrl: `${GH}/releases/tag/${r.tag}`,
    };
  });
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
              Know ls from Linux, dir from Windows or Get-ChildItem from PowerShell? Type any of them on Windows, macOS or Linux and get the same result.
            </p>
            <div className="cta">
              <a className="btn" href="#download">Download v{rel.version}</a>
              <a className="btn ghost" href={GH}>View on GitHub</a>
            </div>
            <p className="meta">Free and open source (MIT). A single file with nothing else to install.</p>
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
              <p className="x">About {Math.round(b.o / b.u)}× faster than {b.ol}</p>
              {[{ n: "UniShell", ms: b.u, o: false }, { n: b.ol, ms: b.o, o: true }].map((r) => (
                <div className={`brow${r.o ? " o" : ""}`} key={r.n}>
                  <div className="blab"><span>{r.n}</span><span>{r.ms} ms</span></div>
                  <div className="bar" role="img" aria-label={`${r.n}: ${r.ms} milliseconds`}><i style={{ width: `${Math.max(2, (r.ms / b.o) * 100)}%` }} /></div>
                </div>
              ))}
            </div>
          ))}
          <p className="note">Median times from the project&rsquo;s own benchmarks on a Windows laptop. Methodology is in <a href={`${GH}/blob/main/docs/benchmarks.md`}>docs/benchmarks.md</a>.</p>
        </section>

        <section id="features" className="sec">
          <h2>Everything you already type, working everywhere</h2>
          <p className="lead">
            If you switch between Windows, macOS and Linux, you have probably typed the right command for the wrong system. UniShell understands all of them, so the same job works however you type it.
          </p>

          <div className="tbl" role="region" aria-label="The same task typed in Bash, cmd and PowerShell" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Task</th>
                  <th scope="col" className="d-bash"><i />Bash</th>
                  <th scope="col" className="d-cmd"><i />cmd</th>
                  <th scope="col" className="d-ps"><i />PowerShell</th>
                </tr>
              </thead>
              <tbody>
                {SAME.map((r) => (
                  <tr key={r.task}>
                    <th scope="row">{r.task}</th>
                    <td><code>{r.bash}</code></td>
                    <td><code>{r.cmd}</code></td>
                    <td><code>{r.ps}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="note">
            Type whichever column you remember. UniShell runs all three the same way on every system. See the <a href={`${GH}#command-translation-reference`}>full translation table</a> for more.
          </p>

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
          <p className="lead">Choose a version and your system, then download the archive or copy an install command. Files come straight from GitHub releases, and the latest version is selected for you.</p>
          <Downloads versions={versions} earlier={EARLIER} changelogUrl={`${GH}/blob/main/CHANGELOG.md`} />

          <h3 className="h3">After installing</h3>
          <div className="two">
            <Cmd title="Run it" cmd={RUN} />
            <Cmd title="Then try mixing dialects at the prompt" cmd={TRY} />
          </div>
          <p className="note">
            On Windows, if <code>unishell</code> isn&rsquo;t recognised, add <code>{"%LOCALAPPDATA%\\Programs\\UniShell\\bin"}</code> to your User PATH and open a new terminal.
          </p>
        </section>

        <section id="contribute" className="sec">
          <h2>Help build UniShell</h2>
          <p className="lead">
            UniShell is free, MIT-licensed and built in the open. You don&rsquo;t need to know shell internals to help: a missing flag, a new command translation, a test or a doc fix all count.
          </p>
          <div className="two">
            <div>
              <h3 className="h3">Get set up</h3>
              <Cmd title="Clone, build and try your change" cmd={SETUP} />
              <p className="note">You need Go, in the version listed in go.mod. Commit messages follow Conventional Commits (feat, fix, docs). Builtins write through <code>builtins.IO</code> so output stays identical on every OS.</p>
            </div>
            <div>
              <h3 className="h3">Good first tasks</h3>
              <ul className="list">
                {STARTERS.map((s) => <li key={s.t}><b>{s.t}</b><code>{s.f}</code></li>)}
              </ul>
              <div className="cta">
                <a className="btn" href={`${GH}/blob/main/docs/good-first-issues.md`}>See all starter tasks</a>
                <a className="btn ghost" href={`${GH}/blob/main/CONTRIBUTING.md`}>Contributing guide</a>
                <a className="btn ghost" href={`${GH}/issues/new/choose`}>Report a bug</a>
              </div>
            </div>
          </div>

          <h3 className="h3">How it works inside</h3>
          <ol className="steps">
            <li><b>Read</b>internal/lexer and internal/parser turn what you type into a command tree.</li>
            <li><b>Translate</b>internal/dialect and internal/translate turn Bash, cmd and PowerShell syntax into one canonical command. This is the step explain shows.</li>
            <li><b>Run</b>internal/executor runs it with pipes and redirections, using a native builtin, a plugin, a pseudo-terminal, an SSH session or an external program.</li>
          </ol>
          <p className="note">
            Prefer another language? Plugins are plain executables named <code>{"unishell-<name>"}</code> that talk JSON-RPC over stdin and stdout. Read the <a href={`${GH}/blob/main/docs/plugins.md`}>plugin guide</a> or the <a href={`${GH}/blob/main/docs/architecture.md`}>architecture notes</a>.
          </p>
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
