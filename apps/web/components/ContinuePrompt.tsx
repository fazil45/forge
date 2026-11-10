"use client";

import { FormEvent, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ContinuePrompt({
  disabled,
  onSubmit,
}: {
  disabled: boolean;
  onSubmit: (prompt: string) => Promise<void>;
}) {
  const [prompt, setPrompt] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = prompt.trim();
    if (!value || disabled) return;
    setPrompt("");
    await onSubmit(value);
  };

  return (
    <form onSubmit={submit} className="shrink-0 border-t border-[#292b35] p-3">
      <label htmlFor="continue-prompt" className="mb-2 block text-[10px] text-[#777580]">
        Continue building
      </label>
          <div className="flex items-end gap-2 rounded-lg border border-[#292b35] bg-[#171921] p-2 focus-within:border-[#5b4e8d]">
            <textarea
              id="continue-prompt"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Ask for another change..."
              disabled={disabled}
              rows={2}
              className="min-w-0 flex-1 resize-none bg-transparent px-1 text-[11px] leading-relaxed text-white outline-none placeholder:text-[#656370] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={disabled || !prompt.trim()}
              aria-label="Send continuation prompt"
              className="grid size-7 shrink-0 place-items-center rounded-md bg-[#8c82d8] text-white transition hover:bg-[#a99afc] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowUp size={14} />
            </button>
          </div>
          <p className="mt-1 text-[9px] text-[#656370]">
            Enter to send · Shift+Enter for a new line
          </p>
    </form>
  );
}
