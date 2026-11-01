"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Code2, Eye, Loader2, Sparkles } from "lucide-react";
import { usePromptStore } from "../../store/PromptStore";
import { useWorkspaceStore } from "../../store/workSpaceStore";
import { ArtifactParser } from "../../lib/artifactParser";
import { enqueue, initWebContainer, writeFile } from "../../lib/webcontainer";
import { FileTree } from "../../components/FileTree";
import { CodeEditor } from "../../components/CodeEditor";
import { Preview } from "../../components/Preview";
import { Terminal } from "../../components/Terminal";

const MARKERS = /<!--(?:TRUNCATED|ERROR)-->/g;
const ANSI = /\x1b\[[0-9;?]*[A-Za-z]/g;
const ws = useWorkspaceStore.getState;

export default function BuilderPage() {
  const router = useRouter();
  const { chatMessages, uiPrompts, startChat, building, setBuilding } = usePromptStore();
  const [tab, setTab] = useState<"code" | "preview">("code");
  const controllerRef = useRef<AbortController | null>(null);
  const startedRef = useRef(false);
  
  useEffect(() => {
    if (chatMessages.length === 0) {
      router.replace("/"); // page was refreshed, store is empty
      return;
    }
    if (startedRef.current) return; // React Strict Mode runs effects twice in dev
    startedRef.current = true;

    const run = async () => {
      ws().reset();

      // 1. Load the starter template into the editor using the same parser
      const base = {
        onFileOpen: (p: string) => ws().openFile(p),
        onFileContent: (p: string, t: string) => ws().appendToFile(p, t),
        onFileClose: (p: string) => ws().closeFile(p),
      };
      const starter = new ArtifactParser(base);
      starter.feed(uiPrompts[0] ?? "");
      starter.end();
      ws().setActive("src/App.tsx");

      // 2. Boot WebContainer: mount starter, npm install, npm run dev
      initWebContainer(ws().files, {
        onPreview: (url) => ws().setPreviewUrl(url),
        onLog: (s) => ws().appendLog(s.replace(ANSI, "")),
      });

      const parser = new ArtifactParser({
        ...base,
        onFileClose: (p) => {
          ws().closeFile(p);
          writeFile(p, ws().files[p]!);
        },
        onShell: (cmd) => enqueue(cmd),
      });

      controllerRef.current = new AbortController();
      setBuilding(true);

      const result = await startChat(
        chatMessages,
        (chunk) => parser.feed(chunk.replace(MARKERS, "")),
        controllerRef.current.signal,
      );

      parser.end();
      setBuilding(false);
      if (result?.errored) toast.error("The model returned no output. Try again.");
      if (result?.truncated) toast.warning("Output was cut off.");
      if (result && !result.errored) setTab("preview");
    };

    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tabClass = (t: string) =>
    `flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-[11px] transition ${
      tab === t
        ? "bg-[#302b4c] text-white shadow-sm"
        : "text-[#777580] hover:bg-[#211f2b] hover:text-[#d8d4e3]"
    }`;

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-[#0d0f13] text-[#f4f2f7]">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#292b35] bg-[#111217] px-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={() => router.push("/")}
            aria-label="Back to home"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-[#292b35] text-[#8d8a98] transition hover:border-[#4a426b] hover:bg-[#211f2b] hover:text-white"
          >
            <ArrowLeft size={15} />
          </button>
          <span className="hidden font-bold tracking-[-.03em] sm:inline">
            Forge<span className="text-[#a99afc]">.</span>
          </span>
          <span className="h-4 w-px bg-[#292b35]" />
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <Sparkles size={14} className="shrink-0 text-[#a99afc]" />
            <span className="truncate text-[#bdb9c8]">Untitled project</span>
          </div>
          <div className="ml-1 flex rounded-lg border border-[#292b35] bg-[#171921] p-0.5 sm:ml-2">
            <button className={tabClass("code")} onClick={() => setTab("code")}>
              <Code2 size={13} /> Code
            </button>
            <button className={tabClass("preview")} onClick={() => setTab("preview")}>
              <Eye size={13} /> Preview
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 text-[11px] text-[#92919c]">
            <span className={`size-1.5 rounded-full ${building ? "animate-pulse bg-[#f0c674]" : "bg-[#75d8ad]"}`} />
            <span className="hidden sm:inline">{building ? "Building your project…" : "Ready to preview"}</span>
            <span className="sm:hidden">{building ? "Building" : "Ready"}</span>
          </div>
          {building && (
            <button
              onClick={() => controllerRef.current?.abort()}
              className="cursor-pointer rounded-md border border-[#4b3944] px-3 py-1.5 text-[11px] text-[#e2a8b2] transition hover:bg-[#2a1e25]"
            >
              Stop
            </button>
          )}
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-[#292b35] bg-[#111217] md:flex">
          <div className="flex h-12 items-center justify-between border-b border-[#20222b] px-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[#aaa6b5]">Explorer</p>
              <p className="mt-0.5 text-[10px] text-[#656370]">Project files</p>
            </div>
            <span className="rounded-full bg-[#211e36] px-2 py-1 text-[10px] text-[#a99afc]">Live</span>
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-3">
            <FileTree />
          </div>
        </aside>
        <section className="min-w-0 flex-1 bg-[#0d0f13]">
          {/* both stay mounted so the iframe doesn't reload on tab switch */}
          <div className={tab === "code" ? "h-full" : "hidden"}><CodeEditor /></div>
          <div className={tab === "preview" ? "h-full" : "hidden"}><Preview /></div>
        </section>
      </div>

      <Terminal />
    </main>
  );
}