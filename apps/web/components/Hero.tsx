import BorderBeam from "border-beam";
import React from "react";

const Hero = () => {
  return (
    <div className="hero-copy">
      <BorderBeam size="md" colorVariant="colorful" strength={0.7} theme="dark">
        <div className="flex items-center gap-2 rounded-full border border-[#39305c] bg-[#1c1930] px-3 py-2 text-[10px] uppercase tracking-[.08em] text-[#aaa1d4]">
          <span className="size-1.5 rounded-full bg-[#75d8ad] shadow-[0_0_10px_#75d8ad]" />
          AI-powered MVP builder
        </div>
      </BorderBeam>
      <div className="relative max-w-[calc(100vw-2rem)] sm:max-w-[min(90vw,64rem)]">
        <div className="absolute left-1 top-12 h-36 w-px bg-linear-to-b from-neutral-700 via-[#5960BF] to-neutral-700" />
        <div className="absolute right-1 top-12 h-36 w-px bg-linear-to-b from-neutral-700 via-[#5960BF] to-neutral-700" />
        <h1 className="mx-auto my-6 max-w-full px-1 text-[clamp(2.25rem,8vw,4.75rem)] font-bold leading-[.98] tracking-[-.065em] sm:my-7 select-none">
          Forge your idea into
          <br />
          <em className="not-italic text-[#a99afc] select-none">a working product.</em>
        </h1>
      </div>
      <p className="mb-9 max-w-137.5 text-sm leading-relaxed text-[#9896a4] select-none">
        Describe what you want to build. Forge plans the experience, writes the
        code, and gives you a live preview in seconds.
      </p>
    </div>
  );
};

export default Hero;
