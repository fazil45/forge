"use client";

import type { BuilderTab } from "../../lib/builder";
import { CodeEditor } from "./CodeEditor";
import { Preview } from "./Preview";
import { Terminal } from "./Terminal";

type BuilderWorkspaceProps = {
  tab: BuilderTab;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
};

export function BuilderWorkspace({
  tab,
  sidebarOpen,
  onToggleSidebar,
}: BuilderWorkspaceProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <section className="min-h-0 flex-1 bg-[#0d0f13]">
        <div className={tab === "code" ? "h-full" : "hidden"}>
          <CodeEditor
            sidebarOpen={sidebarOpen}
            onToggleSidebar={onToggleSidebar}
          />
        </div>
        <div className={tab === "preview" ? "h-full" : "hidden"}>
          <Preview />
        </div>
        <div className={tab === "terminal" ? "h-full" : "hidden"}>
          <Terminal />
        </div>
      </section>
    </div>
  );
}
