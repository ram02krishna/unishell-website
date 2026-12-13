export type Item = { t: string; d: string };
export type Notes = { date: string; summary: string; added: Item[]; fixed: Item[] };

/**
 * Release notes shown on the download section, curated from CHANGELOG.md in the unishell repo.
 * When you tag a new release, add an entry here. A release with no entry still appears in the
 * version list (so downloads keep working) and links to its notes on GitHub.
 */
export const NOTES: Record<string, Notes> = {
  "1.1.0": {
    date: "2026-12-13",
    summary: "macOS system tools and pure-Go archive utilities",
    added: [
      {
        t: "macOS system and hardware commands",
        d: "Cross-platform wrappers for sw_vers, diskutil (list, info), system_profiler (hardware and software overviews), networksetup (-listallnetworkservices, -getinfo) and scutil (--get, --dns).",
      },
      {
        t: "Screenshots, speech and keep-awake",
        d: "screencapture, say and caffeinate now work on Windows: PNG screen capture, System.Speech text to speech, and a keep-awake via SetThreadExecutionState. screencapture and say use the native tools on macOS and Linux.",
      },
      {
        t: "Archives, written in pure Go",
        d: "tar (-c, -x, -t, -z, -f), gzip, gunzip, zip and unzip, with no external tools needed.",
      },
      {
        t: "More text and stream tools",
        d: "sed, awk, xargs, tree, cal, diff, cmp, nl, rev, fold and expr.",
      },
    ],
    fixed: [],
  },
  "1.0.1": {
    date: "2026-12-13",
    summary: "open, clipboard and a batch of POSIX builtins",
    added: [
      {
        t: "open",
        d: "Opens files, folders and URLs in the default app: ShellExecute on Windows, open or xdg-open on Unix. start, Start-Process and xdg-open map to it.",
      },
      {
        t: "Clipboard with pbcopy and pbpaste",
        d: "Uses the Win32 clipboard on Windows. clip, Set-Clipboard and Get-Clipboard map to them.",
      },
      {
        t: "More POSIX builtins",
        d: "which, uname, id, date, sleep, basename, dirname, realpath, rmdir, chmod, ln, stat, tee, seq, tr, cut, printf, true, false, md5 and shasum.",
      },
    ],
    fixed: [
      {
        t: "Installers no longer hit GitHub API limits",
        d: "install.sh and install.ps1 now find the latest release by following the /releases/latest redirect instead of calling api.github.com, which rate-limits anonymous requests.",
      },
    ],
  },
  "1.0.0": {
    date: "2026-12-13",
    summary: "First stable release: prebuilt downloads, scripting, plugins and remote mode",
    added: [
      {
        t: "Prebuilt downloads",
        d: "Static binaries for Linux, macOS and Windows on amd64 and arm64, with SHA-256 checksums.",
      },
      {
        t: "One-command installs",
        d: "A Homebrew formula, a Scoop manifest, a verified shell installer and a PowerShell installer.",
      },
      {
        t: "Scripting",
        d: ".ush scripts with if/elif/else, for, while, functions, local, return, test and [, $1 to $9, $#, $@, $UNISHELL_OS and a ~/.unishrc startup file.",
      },
      {
        t: "Plugins",
        d: "Out-of-process JSON-RPC plugins, with a sample plugin (unishell-hello).",
      },
      {
        t: "Remote mode and safety",
        d: "remote user@host translates commands for the SSH target and verifies known_hosts strictly, plus a detector for destructive commands.",
      },
      {
        t: "Benchmarks and hardening",
        d: "Go benchmarks, fuzz tests for the translator and executor, a golangci-lint CI job and wider test coverage.",
      },
      {
        t: "Documentation",
        d: "README with a demo GIF, architecture and design docs, a contributing guide and GitHub issue templates.",
      },
    ],
    fixed: [
      {
        t: "Faster grep",
        d: "2.17x faster with 95.5% fewer allocations, because it no longer holds every line of the file in memory.",
      },
      {
        t: "Faster wc",
        d: "3.24x faster with 99.0% fewer allocations, because it no longer reads the whole input into memory first.",
      },
      {
        t: "Cancelled pipelines exit non-zero",
        d: "Fixed a race in the executor so a cancelled pipeline always returns a non-zero exit code.",
      },
    ],
  },
};

/** Shown under the version list. Those two tags exist on GitHub but have no prebuilt binaries. */
export const EARLIER =
  "v0.2.0 (interactive line editor, history, job control, pseudo-terminal support and system inspection builtins) and v0.1.0 (the initial MVP) were published without prebuilt binaries, so they aren't listed for download.";
