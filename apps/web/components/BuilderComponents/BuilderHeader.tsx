"use client";

import {
  ArrowLeft,
  Code2,
  Download,
  Eye,
  PanelLeftOpen,
  Sparkles,
  TerminalSquare,
} from "lucide-react";
import type { BuilderTab } from "../../lib/builder";

const TABS = [
  { id: "code" as const, label: "Code", icon: Code2 },
  { id: "preview" as const, label: "Preview", icon: Eye },
  { id: "terminal" as const, label: "Terminal", icon: TerminalSquare },
] as const;

type BuilderHeaderProps = {
  tab: BuilderTab;
  projectName?: string;
  building: boolean;
  exporting: boolean;
  onTabChange: (tab: BuilderTab) => void;
  onBack: () => void;
  onStop: () => void;
  onExport: () => void;
  onOpenFiles: () => void;
};

export function BuilderHeader({
  tab,
  projectName,
  building,
  exporting,
  onTabChange,
  onBack,
  onStop,
  onExport,
  onOpenFiles,
}: BuilderHeaderProps) {
  return (
    <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#292b35] bg-[#111217] px-3 py-2 sm:h-14 sm:flex-nowrap sm:px-5 sm:py-0">
      <div className="order-1 flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          onClick={onBack}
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
            {projectName ?? "Untitled project"}
          </span>
        </div>
      </div>

      <div className="order-2 flex shrink-0 items-center gap-2 sm:order-3 sm:gap-3">
        {tab !== "code" && (
          <button
            type="button"
            onClick={onOpenFiles}
            aria-label="Open project files"
            className="grid size-8 cursor-pointer place-items-center rounded-lg border border-[#292b35] text-[#8d8a98] transition hover:border-[#4a426b] hover:bg-[#211f2b] hover:text-white md:hidden"
          >
            <PanelLeftOpen size={15} />
          </button>
        )}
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
            onClick={onStop}
            className="cursor-pointer rounded-md border border-[#4b3944] px-3 py-1.5 text-[11px] text-[#e2a8b2] transition hover:bg-[#2a1e25]"
          >
            Stop
          </button>
        )}
        <button
          type="button"
          onClick={onExport}
          disabled={building || exporting}
          className="flex cursor-pointer items-center gap-1.5 rounded-md border border-[#292b35] px-2.5 py-1.5 text-[11px] text-[#bdb9c8] transition hover:border-[#4a426b] hover:bg-[#211f2b] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download size={13} className={exporting ? "animate-pulse" : ""} />
          <span className="hidden sm:inline">Export ZIP</span>
          <span className="sm:hidden">ZIP</span>
        </button>
      </div>

      <nav
        aria-label="Builder views"
        className="order-3 flex w-full items-center rounded-lg border border-[#292b35] bg-[#171921] p-0.5 sm:order-2 sm:w-auto"
      >
        {TABS.map(({ id, label, icon: TabIcon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md px-3 py-1.5 text-[11px] transition sm:flex-none ${
              tab === id
                ? "bg-[#302b4c] text-white shadow-sm"
                : "text-[#777580] hover:bg-[#211f2b] hover:text-[#d8d4e3]"
            }`}
            onClick={() => onTabChange(id)}
          >
            <TabIcon size={13} />
            {label}
          </button>
        ))}
      </nav>
    </header>
  );
}
