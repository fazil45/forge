"use client";

import { useEffect, useRef } from "react";
import Editor, { type OnMount, type BeforeMount } from "@monaco-editor/react";
import { FileCode2, LockKeyhole } from "lucide-react";
import { useWorkspaceStore } from "../store/workSpaceStore";
import { writeFile } from "../lib/webcontainer";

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

export function CodeEditor() {
  const activePath = useWorkspaceStore((s) => s.activePath);
  const content = useWorkspaceStore((s) => (s.activePath ? s.files[s.activePath] ?? "" : ""));
  console.log("Active Path",activePath)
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

  if (!activePath) {
    return <div className="grid h-full place-items-center text-xs text-[#777580]">No file selected</div>;
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 items-center justify-between border-b border-[#20222b] bg-[#15171e] px-3 text-[11px] text-[#a4a1ac]">
        <div className="flex min-w-0 items-center gap-2">
          <FileCode2 size={14} className="shrink-0 text-[#8c82d8]" />
          <span className="truncate">{activePath}</span>
          {isStreaming && <span className="rounded bg-[#211e36] px-1.5 py-0.5 text-[10px] text-[#a99afc]">writing…</span>}
        </div>
        {isStreaming && <LockKeyhole size={13} className="text-[#6f6b7b]" />}
      </div>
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
    </div>
  );
}