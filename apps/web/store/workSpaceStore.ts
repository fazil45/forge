import { create } from "zustand";

const cleanFile = (s: string) => {
  let t = s.replace(/^\r?\n/, "");
  t = t.replace(/^```[\w-]*\n/, "").replace(/\n```\s*$/, "");
  return t.trimEnd() + "\n";
};

type WorkSpaceState = {
  files: Record<string, string>;
  activePath: string | null;
  streamingPath: string | null;
  previewUrl: string | null;
  logs: string;
  reset: () => void;
  setActive: (path: string | null) => void;
  startFile: (path: string) => void;
  appendToFile: (path: string, text: string) => void;
  closeFile: (path: string, content?: string) => void;
  editFile: (path: string, content: string) => void;
  setPreviewUrl: (url: string | null) => void;
  appendLog: (text: string) => void;
};

export const useWorkspaceStore = create<WorkSpaceState>((set) => ({
  files: {},
  activePath: null,
  streamingPath: null,
  previewUrl: null,
  logs: "",

  reset: () =>
    set({
      files: {},
      activePath: null,
      streamingPath: null,
      previewUrl: null,
      logs: "",
    }),

  appendToFile: (path, text) =>
    set((state) => ({
      files: { ...state.files, [path]: (state.files[path] ?? "") + text },
    })),

  closeFile: (path, content) =>
    set((state) => ({
      files: {
        ...state.files,
        [path]: cleanFile(content ?? state.files[path] ?? ""),
      },
      streamingPath: state.streamingPath === path ? null : state.streamingPath,
    })),

  editFile: (path, content) =>
    set((state) => ({ files: { ...state.files, [path]: content } })),

  setPreviewUrl: (url) => set({ previewUrl: url }),

  appendLog: (text) =>
    set((state) => ({ logs: (state.logs + text).slice(-20000) })),

  setActive: (path) => set({ activePath: path }),

  startFile: (path) =>
    set((state) => ({
      files: { ...state.files, [path]: "" },
      activePath: state.activePath ?? path,
      streamingPath: path,
    })),
}));
