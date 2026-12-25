"use client";

import { FormEvent, useState } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import SpecularButton from "../SpecularButton";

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
      <label
        htmlFor="continue-prompt"
        className="mb-2 flex items-center gap-1.5 text-[10px] text-[#777580]"
      >
        {disabled && <Loader2 size={11} className="animate-spin text-[#a99afc]" />}
        <span>{disabled ? "Building your changes…" : "Continue building"}</span>
      </label>
      <div
        className={`flex items-end gap-2 rounded-lg border bg-[#171921] p-2 transition ${
          disabled
            ? "border-[#4a426b] shadow-[0_0_0_1px_rgba(169,154,252,.08)]"
            : "border-[#292b35] focus-within:border-[#5b4e8d]"
        }`}
      >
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
          placeholder={disabled ? "Working on your changes…" : "Ask for another change..."}
          disabled={disabled}
          rows={2}
          className="min-w-0 flex-1 resize-none bg-transparent px-1 text-[11px] leading-relaxed text-white outline-none placeholder:text-[#656370] disabled:cursor-wait disabled:opacity-60"
        />
        <SpecularButton
          type="submit"
          disabled={disabled || !prompt.trim()}
          aria-label={disabled ? "Building changes" : "Send continuation prompt"}
          className="grid size-7 shrink-0 place-items-center rounded-md bg-[#8c82d8] text-white transition hover:bg-[#a99afc] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {disabled ? <Loader2 size={14} className="animate-spin" /> : <ArrowUp size={14} />}
        </SpecularButton>
      </div>
      <p className="mt-1 text-[9px] text-[#656370]">
        {disabled ? "The model is thinking and writing files…" : "Enter to send · Shift+Enter for a new line"}
      </p>
    </form>
  );
}
