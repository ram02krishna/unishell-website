"use client";
import { useState } from "react";

export function Copy({ text, label }: { text: string; label?: string }) {
  const [s, setS] = useState<"idle" | "ok" | "fail">("idle");
  const flash = (v: "ok" | "fail") => { setS(v); setTimeout(() => setS("idle"), 1800); };
  return (
    <button className="copy" onClick={() => navigator.clipboard.writeText(text).then(() => flash("ok"), () => flash("fail"))}>
      {s === "ok" ? "Copied" : s === "fail" ? "Copy failed" : <>Copy{label && <span className="sr"> {label}</span>}</>}
    </button>
  );
}

/** A titled, copyable command block. */
export default function Cmd({ title, cmd }: { title: string; cmd: string }) {
  return (
    <div className="cmd">
      <div className="cmd-h"><span>{title}</span><Copy text={cmd} label={title} /></div>
      <pre>{cmd}</pre>
    </div>
  );
}
