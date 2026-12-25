import React from "react";
import SpecularButton from "../SpecularButton";
import { User2 } from "lucide-react";

const NavBar = ({
  setSidebarOpen,
  projects,
  user,
  isPending,
  setTemplatesOpen,
  setHowItWorksOpen,
  setProfileBarOpen,
  setAuthOpen,
}: {
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  projects: any[];
  user: any;
  isPending: boolean;
  setTemplatesOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setHowItWorksOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setProfileBarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setAuthOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  return (
    <header className="relative z-10 mx-auto flex h-16 w-full max-w-295 items-center justify-between px-4 sm:h-18 sm:px-7">
      <div className="flex items-center gap-2.5">
        <span className="ml-0 text-[22px] font-bold tracking-[-.03em] sm:ml-12 sm:text-[28px]">
          Forge<span className="text-[#a99afc]">.</span>
        </span>
      </div>
      <nav className="flex items-center gap-2 text-[11px] text-[#858291] sm:gap-4 sm:text-xs md:gap-6 md:text-sm">
        {projects.length > 0 && (
          <button
            type="button"
            onClick={() => setSidebarOpen((open) => !open)}
            className="cursor-pointer hover:text-white "
          >
            Projects
          </button>
        )}
        <button
          type="button"
          onClick={() => setTemplatesOpen(true)}
          className="cursor-pointer hover:text-white"
        >
          Templates
        </button>
        <button
          type="button"
          onClick={() => setHowItWorksOpen(true)}
          className="cursor-pointer hover:text-white"
        >
          How it works
        </button>
        {isPending ? (
          <div className="size-9" /> // placeholder to avoid a "Sign in" flash
        ) : user ? (
          <button
            onClick={() => setProfileBarOpen((open) => !open)}
            className="cursor-pointer rounded-md px-3 py-2 text-[#d8d4e3]"
          >
            <User2 size={20} />
          </button>
        ) : (
          <SpecularButton
            onClick={() => setAuthOpen(true)}
            className="cursor-pointer rounded-md border border-[#393444] px-3 py-2 text-[#d8d4e3]"
          >
            Sign in
          </SpecularButton>
        )}
      </nav>
    </header>
  );
};

export default NavBar;
