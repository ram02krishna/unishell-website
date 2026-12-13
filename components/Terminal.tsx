"use client";
import { useEffect, useState } from "react";

const D = {
  bash: { label: "Bash", cmds: ["ls -a -R", "grep -in todo main.go", "kill -9 1234"] },
  cmd: { label: "cmd", cmds: ["dir /a /s", "findstr /i /n todo main.go", "taskkill /F /PID 1234"] },
  ps: { label: "PowerShell", cmds: ["Get-ChildItem -Force -Recurse", "Select-String -Pattern todo main.go", "Stop-Process -Id 1234 -Force"] },
} as const;
const CANON = ["ls -a -R", "grep -i -n todo main.go", "kill 1234"];
type K = keyof typeof D;

export default function Terminal() {
  const [k, setK] = useState<K>("bash");
  const [n, setN] = useState(0);
  const cmds = D[k].cmds;
  const total = cmds.reduce((a, c) => a + c.length + 8, 0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(total);
    setN(0);
    const t = setInterval(() => setN((x) => (x >= total ? x : x + 1)), 32);
    return () => clearInterval(t);
  }, [k, total]);

  let o = 0;
  return (
    <div className="term" data-k={k}>
      <div className="term-bar" role="tablist" aria-label="Command dialect">
        {(Object.keys(D) as K[]).map((id) => (
          <button key={id} role="tab" aria-selected={k === id} data-id={id} onClick={() => setK(id)}>
            {D[id].label}
          </button>
        ))}
      </div>
      <pre className="term-body" aria-live="off">
        {cmds.map((c, i) => {
          const typed = Math.max(0, Math.min(c.length, n - o));
          const done = n - o >= c.length + 3;
          o += c.length + 8;
          if (n < o - c.length - 8) return null;
          return (
            <div key={i}>
              <span className="p">[auto] ~&gt; </span>
              {c.slice(0, typed)}
              {!done && <span className="caret" />}
              {done && <div className="out">runs as <b>{CANON[i]}</b> on every OS</div>}
            </div>
          );
        })}
      </pre>
    </div>
  );
}
