"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, TerminalSquare } from "lucide-react";
import { useWorkspaceStore } from "../../store/workSpaceStore";
import SpecularButton from "../SpecularButton";

const lineClass = (line: string) => {
  if (/error|failed|fatal/i.test(line)) return "text-[#f08b9b]";
  if (/warn|warning/i.test(line)) return "text-[#f0c674]";
  if (/success|ready|compiled|done/i.test(line)) return "text-[#75d8ad]";
  if (/^\s*[$>]/.test(line)) return "text-[#a99afc]";
  return "text-[#9a98a5]";
};

export function Terminal() {
  const logs = useWorkspaceStore((s) => s.logs);
  const ref = useRef<HTMLPreElement>(null);
  const [open, setOpen] = useState(true);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [logs]);
  return (
    <section className={`shrink-0 border-t border-[#292b35] bg-[#0a0b0e] ${open ? "h-full" : "h-8"}`}>
      <button onClick={() => setOpen(!open)} className="flex h-8 w-full cursor-pointer items-center justify-between border-b border-[#20222b] px-3 text-left">
        <span className="flex items-center gap-2 text-[11px] font-medium text-[#a4a1ac]">
          <TerminalSquare size={14} className="text-[#8c82d8]" /> Terminal
        </span>
        <span className="flex items-center gap-2 text-[10px] text-[#656370]">
          {logs ? "Output" : "Waiting for output"} {open ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </span>
      </button>
      {open && (
        <pre ref={ref} className="h-[calc(100%-2rem)] overflow-auto p-3 font-mono text-[11px] leading-relaxed">
          {(logs || "Terminal output will appear here…").split("\n").map((line, index) => (
            <span key={`${index}-${line}`} className={`block ${lineClass(line)}`}>
              {line || " "}
            </span>
          ))}
        </pre>
      )}
    </section>
  );
}