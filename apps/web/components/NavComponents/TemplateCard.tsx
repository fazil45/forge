import React from "react";
import SpecularButton from "../SpecularButton";
import { X } from "lucide-react";

const TemplateCard = ({
  setTemplatesOpen,
  promptForm,
  choose,
}: {
  setTemplatesOpen: (open: boolean) => void;
  promptForm: any;
  choose: (starter: string) => string;
}) => {
  const starters = ["Personal finance app", "Portfolio site", "Team workspace"];
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-[#08090d]/75 p-4 backdrop-blur-sm sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="templates-title"
        className="hide-scrollbar relative my-auto max-h-[min(82dvh,42rem)] w-full max-w-xl overflow-y-auto rounded-lg border border-[#39305a] bg-[#14151d] p-5 text-left shadow-[0_24px_90px_rgba(0,0,0,.5)] sm:p-8"
      >
        <SpecularButton
          type="button"
          onClick={() => setTemplatesOpen(false)}
          aria-label="Close templates"
          className="absolute right-4 top-4 grid size-8 cursor-pointer place-items-center rounded-lg text-[#777580] transition hover:bg-[#211f2b] hover:text-white"
        >
          <X size={16} />
        </SpecularButton>
        <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#aaa1d4]">
          Start with a template
        </p>
        <h2
          id="templates-title"
          className="mt-2 text-2xl font-semibold tracking-[-.03em] text-[#f4f2f7]"
        >
          Choose a starting point
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#858291]">
          Pick an idea to fill in the prompt. You can customize it before
          generating your project.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {starters.map((starter) => (
            <li key={starter}>
              <SpecularButton
                type="button"
                onClick={() => {
                  promptForm.setFieldValue("prompt", choose(starter));
                  setTemplatesOpen(false);
                }}
                className="h-full w-full cursor-pointer rounded-lg border border-[#292b35] bg-[#111217] p-4 text-left transition hover:border-[#625789] hover:bg-[#1a1923]"
              >
                <span className="flex w-full flex-col items-start">
                  <span className="text-sm font-medium text-[#e7e4ee]">
                    {starter}
                  </span>
                  <span className="mt-2 text-xs leading-relaxed text-[#858291]">
                    {choose(starter)}
                  </span>
                  <span className="mt-4 text-[10px] font-semibold uppercase tracking-[.12em] text-[#aaa1d4]">
                    Use template
                  </span>
                </span>
              </SpecularButton>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default TemplateCard;
