"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { ArtifactParser } from "../../../lib/artifactParser";
import {
  ANSI_ESCAPE_PATTERN,
  restoreWorkspaceFiles,
  TRUNCATION_MARKER_PATTERN,
  type BuilderTab,
} from "../../../lib/builder";
import {
  enqueue,
  initWebContainer,
  writeFile,
} from "../../../lib/webcontainer";
import { useProjectStore } from "../../../store/ProjectStore";
import { usePromptStore } from "../../../store/PromptStore";
import { useWorkspaceStore } from "../../../store/workSpaceStore";

const getWorkspace = useWorkspaceStore.getState;

export function useBuilderSession(
  projectId: string,
  setTab: (tab: BuilderTab) => void,
) {
  const startedRef = useRef(false);
  const controllerRef = useRef<AbortController | null>(null);

  const { chatMessages, uiPrompts, startChat, addChatMessages, building, setBuilding } =
    usePromptStore();
  const { fetchProject, updateProject } = useProjectStore();

  const continueBuilding = async (prompt: string) => {
    if (building) return;

    const messages = [
      ...usePromptStore.getState().chatMessages,
      { role: "user" as const, content: prompt },
    ];
    const parser = new ArtifactParser({
      onFileOpen: (path) => getWorkspace().startFile(path),
      onFileContent: (path, content) =>
        getWorkspace().appendToFile(path, content),
      onFileClose: (path, content) => {
        getWorkspace().closeFile(path, content);
        void writeFile(path, content);
      },
      onShell: (command) => enqueue(command),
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
      await updateProject(
        projectId,
        getWorkspace().files,
        result.errored ? "FAILED" : "DONE",
      );
    }
    if (result?.errored) {
      toast.error("The model returned no output. Try again.");
    }
    if (result?.truncated) {
      toast.warning("Output was cut off.");
    }
  };

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const start = async () => {
      const loadedProject = await fetchProject(projectId);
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
        onFileClose: (path, content) => {
          getWorkspace().closeFile(path, content);
          void writeFile(path, content);
        },
        onShell: (command) => enqueue(command),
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

      if (result) {
        await updateProject(
          projectId,
          getWorkspace().files,
          result.errored ? "FAILED" : "DONE",
        );
      }
      if (result?.errored) {
        toast.error("The model returned no output. Try again.");
      }
      if (result?.truncated) {
        toast.warning("Output was cut off.");
      }
      if (result && !result.errored) setTab("preview");
    };

    void start();
    // The builder starts once per project page mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopBuilding = () => controllerRef.current?.abort();

  return { building, continueBuilding, stopBuilding };
}
