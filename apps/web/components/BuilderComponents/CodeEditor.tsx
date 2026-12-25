"use client";

import { useEffect, useRef } from "react";
import Editor, { type OnMount, type BeforeMount } from "@monaco-editor/react";
import {
  FileCode2,
  LockKeyhole,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useWorkspaceStore } from "../../store/workSpaceStore";
import { writeFile } from "../../lib/webcontainer";

const LANGS: Record<string, string> = {
  ts: "typescript", tsx: "typescript", js: "javascript", jsx: "javascript",
  json: "json", css: "css", html: "html", md: "markdown",
};
const langFor = (path: string) => LANGS[path.split(".").pop()?.toLowerCase() ?? ""] ?? "plaintext";

const beforeMount: BeforeMount = (monaco) => {
  const ts = monaco.languages.typescript;
  // no red squiggles for imports Monaco can't resolve (react, lucide-react...)
  ts.typescriptDefaults.setDiagnosticsOptions({ noSemanticValidation: true });
  ts.typescriptDefaults.setCompilerOptions({
    jsx: ts.JsxEmit.ReactJSX,
    target: ts.ScriptTarget.ES2020,
    allowNonTsExtensions: true,
  });
};

export function CodeEditor({
  sidebarOpen,
  onToggleSidebar,
}: {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}) {
  const activePath = useWorkspaceStore((s) => s.activePath);
  const content = useWorkspaceStore((s) => (s.activePath ? s.files[s.activePath] ?? "" : ""));
  const streamingPath = useWorkspaceStore((s) => s.streamingPath);
  const editFile = useWorkspaceStore((s) => s.editFile);

  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isStreaming = !!activePath && streamingPath === activePath;

  // keep the view pinned to the newest line while the model types
  useEffect(() => {
    const editor = editorRef.current;
    const model = editor?.getModel();
    if (isStreaming && editor && model) editor.revealLine(model.getLineCount());
  }, [content, isStreaming]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-[#20222b] bg-[#15171e] px-3 text-[11px] text-[#a4a1ac]">
        {activePath ? (
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <FileCode2 size={14} className="shrink-0 text-[#8c82d8]" />
            <span className="truncate">{activePath}</span>
            {isStreaming && <span className="rounded bg-[#211e36] px-1.5 py-0.5 text-[10px] text-[#a99afc]">writing…</span>}
            {isStreaming && <LockKeyhole size={13} className="shrink-0 text-[#6f6b7b]" />}
          </div>
        ) : <span />}
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={
            sidebarOpen ? "Collapse file explorer" : "Expand file explorer"
          }
          title={sidebarOpen ? "Collapse file explorer" : "Expand file explorer"}
          className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-[#8d8a98] transition hover:bg-[#211f2b] hover:text-white"
        >
          {sidebarOpen ? (
            <PanelLeftClose size={14} />
          ) : (
            <PanelLeftOpen size={14} />
          )}
        </button>
      </div>
      {activePath ? (
        <div className="min-h-0 flex-1">
          <Editor
            theme="vs-dark"
            path={activePath}
            language={langFor(activePath)}
            value={content}
            beforeMount={beforeMount}
            onMount={(editor) => (editorRef.current = editor)}
            onChange={(value) => {
              if (isStreaming) return;
              const next = value ?? "";
              editFile(activePath, next);
              if (timer.current) clearTimeout(timer.current);
              timer.current = setTimeout(() => writeFile(activePath, next), 500); // debounce
            }}
            options={{
              readOnly: isStreaming,
              minimap: { enabled: false },
              fontSize: 12,
              lineHeight: 20,
              automaticLayout: true,
              scrollBeyondLastLine: false,
              padding: { top: 14, bottom: 24 },
              smoothScrolling: true,
            }}
          />
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 place-items-center text-xs text-[#777580]">
          No file selected
        </div>
      )}
    </div>
  );
}