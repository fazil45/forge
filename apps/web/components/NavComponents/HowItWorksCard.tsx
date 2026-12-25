import React from "react";
import SpecularButton from "../SpecularButton";
import { X } from "lucide-react";

const HowItWorksCard = ({
  setHowItWorksOpen,
}: {
  setHowItWorksOpen: (open: boolean) => void;
}) => {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-[#08090d]/75 p-4 backdrop-blur-sm sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="how-it-works-title"
        className="hide-scrollbar relative my-auto max-h-[min(82dvh,42rem)] w-full max-w-xl overflow-y-auto rounded-lg border border-[#39305a] bg-[#14151d] p-5 text-left shadow-[0_24px_90px_rgba(0,0,0,.5)] sm:p-8"
      >
        <SpecularButton
          type="button"
          onClick={() => setHowItWorksOpen(false)}
          aria-label="Close how it works"
          className="absolute right-4 top-4 grid size-8 cursor-pointer place-items-center rounded-lg text-[#777580] transition hover:bg-[#211f2b] hover:text-white"
        >
          <X size={16} />
        </SpecularButton>
        <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#aaa1d4]">
          From idea to project
        </p>
        <h2
          id="how-it-works-title"
          className="mt-2 text-2xl font-semibold tracking-[-.03em] text-[#f4f2f7]"
        >
          How to create a project
        </h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#858291]">
          Start with a simple description. Forge turns it into a working project
          you can preview and keep improving.
        </p>
        <ol className="mt-5 grid gap-2 sm:mt-6 sm:grid-cols-3 sm:gap-3">
          {[
            {
              title: "Describe your idea",
              description:
                "Tell Forge what you want to make, who it is for, and the features that matter.",
            },
            {
              title: "Generate your project",
              description:
                "Select Start building and Forge creates the project structure and code for you.",
            },
            {
              title: "Preview and refine",
              description:
                "See the live result, then ask for changes or explore the code in your workspace.",
            },
          ].map(({ title, description }, index) => (
            <li
              key={title}
              className="rounded-lg border border-[#292b35] bg-[#111217] p-4"
            >
              <div className="flex items-center gap-2 text-[#a99afc]">
                <span className="text-[10px] font-semibold uppercase tracking-[.12em]">
                  Step 0{index + 1}
                </span>
              </div>
              <h3 className="mt-4 text-sm font-medium text-[#e7e4ee]">
                {title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#858291]">
                {description}
              </p>
            </li>
          ))}
        </ol>
        <SpecularButton
          type="button"
          onClick={() => setHowItWorksOpen(false)}
          className="mt-6 cursor-pointer rounded-lg bg-[#a99afc] px-4 py-2.5 text-xs font-bold text-[#1f1935] transition hover:bg-[#bdb1ff]"
        >
          Got it, start building
        </SpecularButton>
      </section>
    </div>
  );
};

export default HowItWorksCard;
