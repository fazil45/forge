"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { BuilderHeader } from "../../../components/BuilderComponents/BuilderHeader";
import {
  ExplorerSidebar,
  MobileExplorer,
} from "../../../components/BuilderComponents/ExplorerSidebar";
import { BuilderWorkspace } from "../../../components/BuilderComponents/BuilderWorkspace";
import { exportWorkspace, type BuilderTab } from "../../../lib/builder";
import { useProjectStore } from "../../../store/ProjectStore";
import { useBuilderSession } from "./useBuilderSession";

export default function BuilderPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const [tab, setTab] = useState<BuilderTab>("code");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const activeProject = useProjectStore((state) => state.activeProject);
  const { building, continueBuilding, stopBuilding } = useBuilderSession(
    projectId,
    setTab,
  );

  const exportProject = () => {
    if (exporting) return;
    setExporting(true);
    exportWorkspace(activeProject?.name);
    setExporting(false);
  };

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-[#0d0f13] text-[#f4f2f7]">
      <BuilderHeader
        tab={tab}
        projectName={activeProject?.name}
        building={building}
        exporting={exporting}
        onTabChange={setTab}
        onBack={() => router.push("/")}
        onStop={stopBuilding}
        onExport={exportProject}
        onOpenFiles={() => setSidebarOpen(true)}
      />

      <div className="flex min-h-0 flex-1">
        <ExplorerSidebar
          tab={tab}
          open={sidebarOpen}
          building={building}
          onToggle={() => setSidebarOpen((open) => !open)}
          onContinue={continueBuilding}
        />
        <BuilderWorkspace
          tab={tab}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />
      </div>

      <MobileExplorer
        open={sidebarOpen}
        building={building}
        onClose={() => setSidebarOpen(false)}
        onContinue={continueBuilding}
      />
    </main>
  );
}
