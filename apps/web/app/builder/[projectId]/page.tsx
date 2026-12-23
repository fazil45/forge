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
  Download,
} from "lucide-react";
import { strToU8, zipSync } from "fflate";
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
import { useProjectStore, type Project } from "../../../store/ProjectStore";

type BuilderTab = "code" | "preview" | "terminal";

const TRUNCATION_MARKER_PATTERN = /<!--(?:TRUNCATED|ERROR)-->/g;
const ANSI_ESCAPE_PATTERN = /\x1b\[[0-9;?]*[A-Za-z]/g;
const getWorkspace = useWorkspaceStore.getState;

const BUILDER_TABS = [
  { id: "code" as const, label: "Code", icon: Code2 },
  { id: "preview" as const, label: "Preview", icon: Eye },
  { id: "terminal" as const, label: "Terminal", icon: TerminalSquare },
] as const;

function decodeStoredArtifact(value: unknown): string {
  if (typeof value !== "string") {
    try {
      return JSON.stringify(value);
    } catch {
      return "";
    }
  }

  let stored = value.trim();
  if (!stored) return "";

  try {
    const parsed = JSON.parse(stored);
    if (typeof parsed === "string") stored = parsed;
    else if (Array.isArray(parsed))
      stored = parsed.find((item) => typeof item === "string") ?? "";
  } catch {
    // Legacy records may contain a malformed JSON wrapper around the artifact.
  }

  const artifactStart = stored.indexOf("<artifact");
  const artifactEnd = stored.lastIndexOf("</artifact>");
  if (artifactStart >= 0 && artifactEnd >= artifactStart) {
    stored = stored.slice(artifactStart, artifactEnd + "</artifact>".length);
  }

  return stored
    .replace(/\\"/g, '"')
    .replace(/\\n/g, "\n")
    .replace(/\\\\/g, "\\");
}

function restoreWorkspaceFiles(project: Project | null, starterPrompt: string) {
  getWorkspace().reset();

  const editorCallbacks = {
    onFileOpen: (path: string) => getWorkspace().startFile(path),
    onFileContent: (path: string, content: string) =>
      getWorkspace().appendToFile(path, content),
    onFileClose: (path: string, content: string) =>
      getWorkspace().closeFile(path, content),
  };

  if (!project) {
    const starter = new ArtifactParser(editorCallbacks);
    starter.feed(starterPrompt);
    starter.end();
    return;
  }

  if (project.template) {
    const starter = new ArtifactParser(editorCallbacks);
    starter.feed(decodeStoredArtifact(project.template));
    starter.end();
  }

  if (typeof project.files === "string") {
    try {
      const parsedFiles = JSON.parse(project.files);
      if (
        parsedFiles &&
        typeof parsedFiles === "object" &&
        !Array.isArray(parsedFiles)
      ) {
        for (const [path, content] of Object.entries(parsedFiles)) {
          if (typeof content === "string") {
            getWorkspace().closeFile(path, content);
          }
        }
      }
    } catch {
      // Prompt text and legacy artifact text do not contain a JSON file map.
    }

    const savedArtifact = decodeStoredArtifact(project.files);
    if (savedArtifact.includes("<action")) {
      const savedFiles = new ArtifactParser(editorCallbacks);
      savedFiles.feed(savedArtifact);
      savedFiles.end();
    }
    return;
  }

  if (project.files && typeof project.files === "object") {
    for (const [path, content] of Object.entries(project.files)) {
      if (typeof content === "string") {
        getWorkspace().closeFile(path, content);
      }
    }
  }
}

export default function BuilderPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const { activeProject, fetchProject, updateProject } = useProjectStore();
  const {
    chatMessages,
    uiPrompts,
    startChat,
    addChatMessages,
    building,
    setBuilding,
  } = usePromptStore();
  const [tab, setTab] = useState<BuilderTab>("code");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);
  const startedRef = useRef(false);

  const continueBuilding = async (prompt: string) => {
    if (building) return;
    const messages = [
      ...usePromptStore.getState().chatMessages,
      { role: "user" as const, content: prompt },
    ];
    const parser = new ArtifactParser({
      onFileOpen: (p) => getWorkspace().startFile(p),
      onFileContent: (p, t) => getWorkspace().appendToFile(p, t),
      onFileClose: (p, content) => {
        getWorkspace().closeFile(p, content);
        void writeFile(p, content);
      },
      onShell: (cmd) => enqueue(cmd),
    });

    setBuilding(true);
    const controller = new AbortController();
    controllerRef.current = controller;
    const result = await startChat(
      messages,
      (chunk) => parser.feed(chunk.replace(TRUNCATION_MARKER_PATTERN, "")),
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
      if (projectId) {
        await updateProject(
          projectId,
          getWorkspace().files,
          result.errored ? "FAILED" : "DONE",
        );
      }
    }
    if (result?.errored)
      toast.error("The model returned no output. Try again.");
    if (result?.truncated) toast.warning("Output was cut off.");
  };

  useEffect(() => {
    if (startedRef.current) return; // React Strict Mode runs effects twice in dev
    startedRef.current = true;

    const run = async () => {
      const loadedProject = projectId ? await fetchProject(projectId) : null;
      restoreWorkspaceFiles(loadedProject, uiPrompts[0] ?? "");

      initWebContainer(getWorkspace().files, {
        onPreview: (url) => getWorkspace().setPreviewUrl(url),
        onLog: (message) =>
          getWorkspace().appendLog(message.replace(ANSI_ESCAPE_PATTERN, "")),
      });

      const parser = new ArtifactParser({
        onFileOpen: (path) => getWorkspace().startFile(path),
        onFileContent: (path, content) =>
          getWorkspace().appendToFile(path, content),
        onFileClose: (p, content) => {
          getWorkspace().closeFile(p, content);
          writeFile(p, content);
        },
        onShell: (cmd) => enqueue(cmd),
      });

      if (
        loadedProject &&
        (loadedProject.status === "DONE" || loadedProject.status === "FAILED")
      ) {
        setBuilding(false);
        setTab("preview");
        return;
      }

      controllerRef.current = new AbortController();
      setBuilding(true);

      const result = await startChat(
        chatMessages,
        (chunk) => parser.feed(chunk.replace(TRUNCATION_MARKER_PATTERN, "")),
        controllerRef.current.signal,
      );

      parser.end();
      setBuilding(false);
      if (projectId && result) {
        await updateProject(
          projectId,
          getWorkspace().files,
          result.errored ? "FAILED" : "DONE",
        );
      }
      if (result?.errored)
        toast.error("The model returned no output. Try again.");
      if (result?.truncated) toast.warning("Output was cut off.");
      if (result && !result.errored) setTab("preview");
    };

    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exportProject = () => {
    if (exporting) return;

    const files = getWorkspace().files;
    if (Object.keys(files).length === 0) {
      toast.error("There are no project files to export.");
      return;
    }

    setExporting(true);
    try {
      const zipFiles: Record<string, Uint8Array> = {};
      for (const [path, content] of Object.entries(files)) {
        const safePath = path.replace(/^\/+/, "").replace(/\\/g, "/");
        if (
          safePath &&
          !safePath.startsWith(".git/") &&
          !safePath.includes("node_modules/")
        ) {
          zipFiles[safePath] = strToU8(content);
        }
      }

      if (Object.keys(zipFiles).length === 0) {
        toast.error("There are no project files to export.");
        return;
      }

      const archive = zipSync(zipFiles, { level: 6 });
      const blob = new Blob([archive], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const projectName =
        activeProject?.name
          ?.toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || "forge-project";

      link.href = url;
      link.download = `${projectName}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("Project exported as ZIP");
    } catch (error) {
      console.error("Error exporting project:", error);
      toast.error("Could not export project.");
    } finally {
      setExporting(false);
    }
  };

  const tabClass = (tabId: BuilderTab) =>
    `flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-[11px] transition ${
      tab === tabId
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
            {BUILDER_TABS.map(({ id, label, icon: TabIcon }) => (
              <button
                key={id}
                type="button"
                className={tabClass(id)}
                onClick={() => setTab(id)}
              >
                <TabIcon size={13} />
                {label}
              </button>
            ))}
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
          <button
            type="button"
            onClick={exportProject}
            disabled={building || exporting}
            className="flex cursor-pointer items-center gap-1.5 rounded-md border border-[#292b35] px-2.5 py-1.5 text-[11px] text-[#bdb9c8] transition hover:border-[#4a426b] hover:bg-[#211f2b] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={13} className={exporting ? "animate-pulse" : ""} />
            <span className="hidden sm:inline">Export ZIP</span>
            <span className="sm:hidden">ZIP</span>
          </button>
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
