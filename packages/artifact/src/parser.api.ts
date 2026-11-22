import { ArtifactParser } from "./parser.web";

export const clean = (s: string) => {
  let t = s.replace(/^\r?\n/, "");
  t = t.replace(/^```[\w-]*\n/, "").replace(/\n```\s*$/, "");
  return t.trimEnd() + "\n";
};

// Apply one artifact's files on top of an existing snapshot
export function applyArtifact(base: Record<string, string>, text: string) {
  const files = { ...base };
  const parser = new ArtifactParser({
    onFileOpen: (p) => (files[p] = ""),
    onFileContent: (p, t) => (files[p] += t),
    onFileClose: (p) => (files[p] = clean(files[p]!)),
  });
  parser.feed(text);
  parser.end();
  return files;
}

// Fallback: rebuild a snapshot by replaying every assistant message
export function replay(starter: Record<string, string>, assistantTexts: string[]) {
  return assistantTexts.reduce((files, text) => applyArtifact(files, text), starter);
}

// Turn a snapshot back into artifact text for the model
export const filesToArtifact = (files: Record<string, string>) =>
  `<artifact id="project-import" title="Project Files">` +
  Object.entries(files)
    .map(([p, c]) => `<action type="file" filePath="${p}">${c}</action>`)
    .join("") +
  `</artifact>`;