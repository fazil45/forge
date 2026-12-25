import { strToU8, zipSync } from "fflate";
import { toast } from "sonner";
import { ArtifactParser } from "./artifactParser";
import { useWorkspaceStore } from "../store/workSpaceStore";
import type { Project } from "../store/ProjectStore";

export type BuilderTab = "code" | "preview" | "terminal";

export const TRUNCATION_MARKER_PATTERN = /<!--(?:TRUNCATED|ERROR)-->/g;
export const ANSI_ESCAPE_PATTERN = /\x1b\[[0-9;?]*[A-Za-z]/g;

const getWorkspace = useWorkspaceStore.getState;

export function decodeStoredArtifact(value: unknown): string {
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
    else if (Array.isArray(parsed)) {
      stored = parsed.find((item) => typeof item === "string") ?? "";
    }
  } catch {
    stored = value;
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

export function restoreWorkspaceFiles(
  project: Project | null,
  starterPrompt: string,
) {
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
      // Legacy prompt/artifact records are handled below.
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

export function exportWorkspace(projectName?: string) {
  const files = getWorkspace().files;
  if (Object.keys(files).length === 0) {
    toast.error("There are no project files to export.");
    return;
  }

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
    const safeName =
      projectName
        ?.toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "forge-project";

    link.href = url;
    link.download = `${safeName}.zip`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("Project exported as ZIP");
  } catch (error) {
    console.error("Error exporting project:", error);
    toast.error("Could not export project.");
  }
}
