"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import type { BuilderTab } from "../../lib/builder";
import { ContinuePrompt } from "./ContinuePrompt";
import { FileTree } from "./FileTree";

type ExplorerContentProps = {
  building: boolean;
  onContinue: (prompt: string) => Promise<void>;
  onClose?: () => void;
};

export function ExplorerContent({
  building,
  onContinue,
  onClose,
}: ExplorerContentProps) {
  return (
    <>
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#20222b] px-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[#aaa6b5]">
            Explorer
          </p>
          <p className="mt-0.5 text-[10px] text-[#656370]">Project files</p>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project files"
            className="grid size-8 cursor-pointer place-items-center rounded-lg text-[#8d8a98] transition hover:bg-[#211f2b] hover:text-white"
          >
            <PanelLeftClose size={15} />
          </button>
        ) : (
          <span className="rounded-full bg-[#211e36] px-2 py-1 text-[10px] text-[#a99afc]">
            Live
          </span>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3">
        <FileTree />
      </div>
      <ContinuePrompt disabled={building} onSubmit={onContinue} />
    </>
  );
}

type ExplorerSidebarProps = {
  tab: BuilderTab;
  open: boolean;
  building: boolean;
  onToggle: () => void;
  onContinue: (prompt: string) => Promise<void>;
};

export function ExplorerSidebar({
  tab,
  open,
  building,
  onToggle,
  onContinue,
}: ExplorerSidebarProps) {
  return (
    <aside
      className={`hidden shrink-0 flex-col overflow-hidden border-[#292b35] bg-[#111217] transition-[width] duration-200 md:flex ${
        open
          ? "w-64 border-r"
          : tab === "code"
            ? "w-0 border-r-0"
            : "w-10 border-r"
      }`}
    >
      {open ? (
        <ExplorerContent
          building={building}
          onContinue={onContinue}
          onClose={onToggle}
        />
      ) : (
        <div className="flex h-12 shrink-0 items-center justify-center border-b border-[#20222b]">
          {tab !== "code" && (
            <button
              type="button"
              onClick={onToggle}
              aria-label="Expand file explorer"
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[#8d8a98] transition hover:bg-[#211f2b] hover:text-white"
            >
              <PanelLeftOpen size={15} />
            </button>
          )}
        </div>
      )}
    </aside>
  );
}

export function MobileExplorer({
  open,
  building,
  onClose,
  onContinue,
}: {
  open: boolean;
  building: boolean;
  onClose: () => void;
  onContinue: (prompt: string) => Promise<void>;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 md:hidden"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Project files and prompt"
        className="absolute inset-y-0 left-0 flex w-[min(20rem,88vw)] flex-col border-r border-[#292b35] bg-[#111217] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <ExplorerContent
          building={building}
          onContinue={onContinue}
          onClose={onClose}
        />
      </aside>
    </div>
  );
}
