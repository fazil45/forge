"use client";

import { ExternalLink, Loader2, Radio } from "lucide-react";
import { useWorkspaceStore } from "../../store/workSpaceStore";

export function Preview() {
  const url = useWorkspaceStore((s) => s.previewUrl);
  if (!url) {
    return (
      <div className="grid h-full place-items-center bg-[#111217] text-xs text-[#777580]">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="grid size-12 place-items-center rounded-2xl border border-[#39305c] bg-[#211e36] text-[#a99afc]">
            <Loader2 size={20} className="animate-spin" />
          </div>
          <div>
            <p className="text-sm text-[#d8d4e3]">Starting preview</p>
            <p className="mt-1 text-[11px] text-[#6f6d79]">Your live app will appear here in a moment.</p>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col bg-[#111217]">
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#20222b] px-3">
        <div className="flex items-center gap-2 text-[11px] text-[#a4a1ac]">
          <Radio size={13} className="text-[#75d8ad]" />
          Live preview
        </div>
        <a href={url} target="_blank" rel="noreferrer" className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[#777580] transition hover:text-white">
          Open in new tab <ExternalLink size={12} />
        </a>
      </div>
      <iframe src={url} title="Preview" className="min-h-0 flex-1 bg-white" allow="cross-origin-isolated" />
    </div>
  );
}