import React from "react";

const Footer = () => {
  return (
    <div className="relative z-10 mx-auto flex max-w-295 flex-col items-center gap-3 px-4 pb-6 text-center text-[10px] text-[#676572] sm:flex-row sm:justify-between sm:px-7 sm:pb-7 sm:text-left sm:text-[11px] select-none">
      <span>From idea to interface</span>
      <div>
        <b className="font-medium text-[#afa6dc]">01</b> Describe{" "}
        <i className="px-1 not-italic text-[#575362] sm:px-3">→</i>{" "}
        <b className="font-medium text-[#afa6dc]">02</b> Generate{" "}
        <i className="px-3 not-italic text-[#575362]">→</i>{" "}
        <b className="font-medium text-[#afa6dc]">03</b> Refine
      </div>
    </div>
  );
};

export default Footer;
