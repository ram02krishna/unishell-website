"use client";
import { useState } from "react";

export function Copy({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button className="copy" onClick={() => navigator.clipboard.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1500); })}>
      {ok ? "Copied" : "Copy"}
    </button>
  );
}

/** A titled, copyable command block. */
export default function Cmd({ title, cmd }: { title: string; cmd: string }) {
  return (
    <div className="cmd">
      <div className="cmd-h"><span>{title}</span><Copy text={cmd} /></div>
      <pre>{cmd}</pre>
    </div>
  );
}
