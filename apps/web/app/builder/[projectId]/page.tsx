"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Code2,
  Eye,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  TerminalSquare,
} from "lucide-react";
import { usePromptStore } from "../../../store/PromptStore";
import { useWorkspaceStore } from "../../../store/workSpaceStore";
import { ArtifactParser } from "../../../lib/artifactParser";
import {
  enqueue,
  initWebContainer,
  writeFile,
} from "../../../lib/webcontainer";
import { FileTree } from "../../../components/FileTree";
import { ContinuePrompt } from "../../../components/ContinuePrompt";
import { CodeEditor } from "../../../components/CodeEditor";
import { Preview } from "../../../components/Preview";
import { Terminal } from "../../../components/Terminal";
import { useProjectStore } from "../../../store/ProjectStore";

const MARKERS = /<!--(?:TRUNCATED|ERROR)-->/g;
const ANSI = /\x1b\[[0-9;?]*[A-Za-z]/g;
const ws = useWorkspaceStore.getState;

export default function BuilderPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const { activeProject, fetchProject } = useProjectStore();
  const {
    chatMessages,
    uiPrompts,
    startChat,
    addChatMessages,
    building,
    setBuilding,
  } = usePromptStore();
  const [tab, setTab] = useState<"code" | "preview" | "terminal">("code");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const controllerRef = useRef<AbortController | null>(null);
  const startedRef = useRef(false);

  const continueBuilding = async (prompt: string) => {
    if (building) return;
    const messages = [
      ...usePromptStore.getState().chatMessages,
      { role: "user" as const, content: prompt },
    ];
    const parser = new ArtifactParser({
      onFileOpen: (p) => ws().startFile(p),
      onFileContent: (p, t) => ws().appendToFile(p, t),
      onFileClose: (p, content) => {
        ws().closeFile(p, content);
        void writeFile(p, content);
      },
      onShell: (cmd) => enqueue(cmd),
    });

    setBuilding(true);
    const controller = new AbortController();
    controllerRef.current = controller;
    const result = await startChat(
      messages,
      (chunk) => parser.feed(chunk.replace(MARKERS, "")),
      controller.signal,
    );
    parser.end();
    setBuilding(false);
    if (result) {
      addChatMessages([
        { role: "user", content: prompt },
        ...(result.text
          ? [{ role: "assistant" as const, content: result.text }]
          : []),
      ]);
    }
    if (result?.errored)
      toast.error("The model returned no output. Try again.");
    if (result?.truncated) toast.warning("Output was cut off.");
  };

  const fetchingProject = async () => {
    if (!projectId) return;
    await fetchProject(projectId);
  };

  useEffect(() => {
    fetchingProject();

    if (startedRef.current) return; // React Strict Mode runs effects twice in dev
    startedRef.current = true;

    const run = async () => {
      ws().reset();

      // 1. Load the starter template into the editor using the same parser
      const base = {
        onFileOpen: (p: string) => ws().startFile(p),
        onFileContent: (p: string, t: string) => ws().appendToFile(p, t),
        onFileClose: (p: string, content: string) => ws().closeFile(p, content),
      };

      if (!projectId || !activeProject) {
        const starter = new ArtifactParser(base);
        starter.feed(uiPrompts[0] ?? "");
        starter.end();
      } else if (typeof activeProject.files === "string") {
        const saved = new ArtifactParser(base);
        saved.feed(activeProject.files);
        saved.end();
      } else if (
        activeProject.files &&
        typeof activeProject.files === "object"
      ) {
        for (const [path, content] of Object.entries(activeProject.files)) {
          if (typeof content === "string") ws().closeFile(path, content);
        }
      }

      // 2. Boot WebContainer: mount starter, npm install, npm run dev
      initWebContainer(ws().files, {
        onPreview: (url) => ws().setPreviewUrl(url),
        onLog: (s) => ws().appendLog(s.replace(ANSI, "")),
      });

      const parser = new ArtifactParser({
        ...base,
        onFileClose: (p, content) => {
          ws().closeFile(p, content);
          writeFile(p, content);
        },
        onShell: (cmd) => enqueue(cmd),
      });

      if (projectId && activeProject) {
        setBuilding(false);
        setTab("preview");
        return;
      }

      controllerRef.current = new AbortController();
      setBuilding(true);

      const result = await startChat(
        chatMessages,
        (chunk) => parser.feed(chunk.replace(MARKERS, "")),
        controllerRef.current.signal,
      );

      parser.end();
      setBuilding(false);
      if (result?.errored)
        toast.error("The model returned no output. Try again.");
      if (result?.truncated) toast.warning("Output was cut off.");
      if (result && !result.errored) setTab("preview");
    };

    if (activeProject?.status === "GENERATING") {

    }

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
            <span className="truncate text-[#bdb9c8]">
              {activeProject?.name ?? "Untitled project"}
            </span>
          </div>
          <div className="ml-1 flex rounded-lg border border-[#292b35] bg-[#171921] p-0.5 sm:ml-2">
            <button className={tabClass("code")} onClick={() => setTab("code")}>
              <Code2 size={13} /> Code
            </button>
            <button
              className={tabClass("preview")}
              onClick={() => setTab("preview")}
            >
              <Eye size={13} /> Preview
            </button>
            <button
              className={tabClass("terminal")}
              onClick={() => setTab("terminal")}
            >
              <TerminalSquare size={13} /> Terminal
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 text-[11px] text-[#92919c]">
            <span
              className={`size-1.5 rounded-full ${building ? "animate-pulse bg-[#f0c674]" : "bg-[#75d8ad]"}`}
            />
            <span className="hidden sm:inline">
              {building ? "Building your project…" : "Ready to preview"}
            </span>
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
        <aside
          className={`hidden shrink-0 flex-col overflow-hidden border-r border-[#292b35] bg-[#111217] transition-[width] duration-200 md:flex ${
            sidebarOpen ? "w-64" : "w-10"
          }`}
        >
          <div
            className={`flex h-12 shrink-0 items-center border-b border-[#20222b] ${
              sidebarOpen ? "justify-between px-4" : "justify-center"
            }`}
          >
            {sidebarOpen && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[#aaa6b5]">
                  Explorer
                </p>
                <p className="mt-0.5 text-[10px] text-[#656370]">
                  Project files
                </p>
              </div>
            )}
            {sidebarOpen && (
              <span className="rounded-full bg-[#211e36] px-2 py-1 text-[10px] text-[#a99afc]">
                Live
              </span>
            )}
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label={
                sidebarOpen ? "Collapse file explorer" : "Expand file explorer"
              }
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[#8d8a98] transition hover:bg-[#211f2b] hover:text-white"
            >
              {sidebarOpen ? (
                <PanelLeftClose size={15} />
              ) : (
                <PanelLeftOpen size={15} />
              )}
            </button>
          </div>
          <div
            className={`min-h-0 flex-1 overflow-auto p-3 ${!sidebarOpen ? "invisible" : ""}`}
          >
            <FileTree />
          </div>
          <div className={!sidebarOpen ? "invisible" : ""}>
            <ContinuePrompt disabled={building} onSubmit={continueBuilding} />
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <section className="min-h-0 flex-1 bg-[#0d0f13]">
            <div className={tab === "code" ? "h-full" : "hidden"}>
              <CodeEditor />
            </div>
            <div className={tab === "preview" ? "h-full" : "hidden"}>
              <Preview />
            </div>
            <div className={tab === "terminal" ? "h-full" : "hidden"}>
              <Terminal />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
