import { Folder, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import React from "react";

const ProjectSideBar = ({
  sidebarOpen,
  setSidebarOpen,
  router,
  projects,
  openProject,
}: {
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  router: AppRouterInstance;
  projects: { id: string; name: string }[];
  openProject: (id: string) => void;
}) => {
  return (
    <aside
      className={`fixed bottom-0 left-0 top-0 z-20 flex flex-col overflow-hidden border border-[#292b35] bg-[#111217]/95 shadow-[0_18px_50px_rgba(0,0,0,.28)] backdrop-blur-xl transition-[width,transform] duration-200 ${
        sidebarOpen
          ? "w-60 translate-x-0"
          : "w-0 -translate-x-full md:w-12 md:translate-x-0"
      }`}
    >
      <div
        className={`flex h-14 shrink-0 items-center border-b border-[#292b35] ${
          sidebarOpen ? "justify-between px-3" : "justify-center"
        }`}
      >
        {sidebarOpen && (
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[.14em] text-[#777382]">
              Workspace
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#dcd8e7]">
              Previous projects
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={() => setSidebarOpen((open) => !open)}
          aria-label={sidebarOpen ? "Collapse projects" : "Expand projects"}
          className="grid size-8 cursor-pointer place-items-center rounded-md text-[#777382] hover:bg-[#24232f] hover:text-white"
        >
          {sidebarOpen ? (
            <PanelLeftClose size={14} />
          ) : (
            <PanelLeftOpen size={14} />
          )}
        </button>
      </div>

      {sidebarOpen ? (
        <div className="flex-1 overflow-y-auto p-2">
          {projects.map((project) => (
            <button
              key={project.id}
              onClick={() => router.push(`/builder/${project.id}`)}
              className={`group flex w-full cursor-pointer items-center gap-2.5  px-2.5 py-2.5 text-left text-[#aaa6b5] transition hover:bg-[#1d1b29] hover:text-[#eceaf2] border-b border-neutral-500 `}
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-md border border-[#39364a] bg-[#232236] text-[#aaa0ef]">
                <Folder size={12} />
              </span>
              <span className="min-w-0 flex-1 truncate text-[11px]">
                {project.name}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 pt-2">
          {projects.slice(0, 8).map((project) => (
            <button
              key={project.id}
              onClick={() => void openProject(project.id)}
              title={project.name}
              className="grid size-8 cursor-pointer place-items-center rounded-md text-[#777382] hover:bg-[#24232f] hover:text-[#c9c6d4]"
            >
              <Folder size={14} />
            </button>
          ))}
        </div>
      )}
    </aside>
  );
};

export default ProjectSideBar;
