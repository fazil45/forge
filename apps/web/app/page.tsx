"use client";

import { useEffect, useState } from "react";
import { useForm } from "@tanstack/react-form";
import {
  Folder,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  User2,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "../components/Button";
import "./globals.css";
import { usePromptStore } from "../store/PromptStore";
import { useRouter } from "next/navigation";
import { AuthCard } from "../components/AuthCard";
import { useProjectStore } from "../store/ProjectStore";
import { useCurrentUser } from "../lib/auth";
import { useAuthStore } from "../store/AuthStore";
import { useQueryClient } from "@tanstack/react-query";

const starters = ["Personal finance app", "Portfolio site", "Team workspace"];

export default function Page() {
  const router = useRouter();
  const [authOpen, setAuthOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileBarOpen, setProfileBarOpen] = useState(false);
  const { building, findTemplate, setBuilding, setMessage } = usePromptStore();
  const { createProject, projects, fetchProjects, fetchProject } =
    useProjectStore();
  const { signout } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: user, isPending } = useCurrentUser();

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  const choose = (name: string) =>
    name === "Personal finance app"
      ? "A calm personal finance app with spending insights and savings goals."
      : name === "Portfolio site"
        ? "A bold portfolio site for a product designer with selected work and a contact form."
        : "A lightweight project management app for a distributed team.";

  const openProject = async (projectId: string) => {
    const project = await fetchProject(projectId);
    if (!project) return;

    usePromptStore.setState({
      chatMessages: [
        {
          role: "assistant",
          content: typeof project.files === "string" ? project.files : "",
        },
      ],
      uiPrompts: [project.template],
      message: project.name,
    });
    router.push(`/builder/${projectId}`);
  };

  const promptForm = useForm({
    defaultValues: { prompt: "" },
    onSubmit: async ({ value }) => {
      const prompt = value.prompt.trim();
      if (!prompt) return;

      try {
        setMessage(prompt);
        setBuilding(true);
        const response = await findTemplate(prompt);
        if (!response?.messages || !response?.uiPrompts) {
          setBuilding(false);
          return;
        }

        const projectId = await createProject(
          response.uiPrompts as unknown as string[],
        );
        if (!projectId) {
          setBuilding(false);
          return;
        }

        usePromptStore.setState({
          chatMessages: response.messages,
          uiPrompts: response.uiPrompts,
        });
        setBuilding(false);
        router.push(`/builder/${projectId}`);
      } catch (error) {
        console.error(error);
        setBuilding(false);
      }
    },
  });

  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_50%_18%,#272043_0,transparent_34%),radial-gradient(circle_at_90%_80%,#17172a_0,transparent_30%),#0d0f13] text-[#f4f2f7]">
      <div className="absolute -top-15 right-1/3 h-[45%] w-[35%] rounded-full bg-[#231D3C] blur-2xl" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="background-shine absolute left-[-18%] top-[8%] h-130 w-130 rounded-full" />
        <div className="absolute right-[-12%] top-[42%] h-105 w-105 rounded-full bg-[#302866]/25 blur-3xl" />
        <span className="star-dot star-dot-one absolute left-[14%] top-[24%]" />
        <span className="star-dot star-dot-two absolute right-[18%] top-[17%]" />
        <span className="star-dot star-dot-three absolute right-[9%] top-[68%]" />
        <span className="star-dot star-dot-four absolute left-[24%] top-[78%]" />
        <span className="star-dot star-dot-five absolute left-[7%] top-[55%]" />
        <span className="star-dot star-dot-six absolute left-[42%] top-[12%]" />
        <span className="star-dot star-dot-seven absolute right-[34%] top-[82%]" />
        <span className="star-dot star-dot-eight absolute right-[5%] top-[35%]" />
      </div>

      {projects.length > 0 && (
        <aside
          className={`fixed bottom-0 left-0 top-0 z-20 flex flex-col overflow-hidden  border border-[#292b35] bg-[#111217]/95 shadow-[0_18px_50px_rgba(0,0,0,.28)] backdrop-blur-xl transition-[width,transform] duration-200 ${
            sidebarOpen ? "w-60 translate-x-0" : "w-12 translate-x-0"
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
                  className="group flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-left text-[#aaa6b5] transition hover:bg-[#1d1b29] hover:text-[#eceaf2]"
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
      )}

      <header className="relative z-10 mx-auto flex h-18 max-w-295 items-center justify-between px-7">
        <div className="flex items-center gap-2.5">
          <span className="text-[18px] ml-12 font-bold tracking-[-.03em]">
            Forge<span className="text-[#a99afc]">.</span>
          </span>
        </div>
        <nav className="flex items-center gap-6 text-xs text-[#858291]">
          {projects.length > 0 && (
            <button
              type="button"
              onClick={() => setSidebarOpen((open) => !open)}
              className="cursor-pointer hover:text-white"
            >
              Projects
            </button>
          )}
          <button className="cursor-pointer hover:text-white">Templates</button>
          <button className="cursor-pointer hover:text-white">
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
            <button
              onClick={() => setAuthOpen(true)}
              className="cursor-pointer rounded-md border border-[#393444] px-3 py-2 text-[#d8d4e3]"
            >
              Sign in
            </button>
          )}
        </nav>
      </header>

      {profileBarOpen && (
        <div className="max-w-lg overflow-hidden rounded-xl border border-[#39305a] bg-[#14151d] text-left shadow-[0_24px_90px_rgba(0,0,0,.5)] fixed right-5 top-18 z-50">
          <div className="p-7 sm:p-8">
            <button
              type="button"
              onClick={() => setProfileBarOpen(false)}
              aria-label="Close account card"
              className="absolute right-5 top-5 grid size-8 place-items-center rounded-lg text-[#777580] transition hover:bg-[#211f2b] hover:text-white cursor-pointer"
            >
              <X size={16} />
            </button>
            <div className="grid size-12 place-items-center rounded-2xl border border-[#39305c] bg-[#211e36] text-[#a99afc]">
              <UserRound size={20} />
            </div>
            <p className="mt-6 text-[10px] font-semibold uppercase tracking-[.16em] text-[#aaa1d4]">
              Account
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-.03em] text-[#f4f2f7]">
              {user?.name}
            </h2>
            <p className="mt-1 text-sm text-[#858291]">{user?.email}</p>
            <div className="mt-6 rounded-xl border border-[#292b35] bg-[#111217] px-4 py-3 text-xs text-[#858291]">
              Your Forge account is ready to turn ideas into working products.
            </div>
            <button
              type="button"
              onClick={async () => {
                await signout();
                queryClient.setQueryData(["me"], null);
                setProfileBarOpen(false);
              }}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#393444] px-4 py-3 text-sm font-medium text-[#d8d4e3] transition hover:border-[#5b4e8d] hover:bg-[#211f2b]"
            >
              <LogOut size={15} />
              Sign out
            </button>
          </div>
        </div>
      )}

      <section className="relative z-10 flex min-h-[calc(100vh-140px)] flex-col items-center px-5 pb-18 pt-12 text-center">
        <div className="flex items-center gap-2 rounded-full border border-[#39305c] bg-[#1c1930] px-3 py-2 text-[10px] uppercase tracking-[.08em] text-[#aaa1d4]">
          <span className="size-1.5 rounded-full bg-[#75d8ad] shadow-[0_0_10px_#75d8ad]" />
          AI-powered product builder
        </div>
        <div className="relative">
          <div className="absolute left-1 top-12 h-36 w-px bg-linear-to-b from-neutral-700 via-[#5960BF] to-neutral-700" />
          <div className="absolute right-1 top-12 h-36 w-px bg-linear-to-b from-neutral-700 via-[#5960BF] to-neutral-700" />
          <h1 className="mx-36 my-7 text-[clamp(42px,6vw,76px)] font-bold leading-[.98] tracking-[-.065em]">
            Turn your idea into
            <br />
            <em className="not-italic text-[#a99afc]">a working product.</em>
          </h1>
        </div>
        <p className="mb-9 max-w-137.5 text-sm leading-relaxed text-[#9896a4]">
          Describe what you want to build. Forge plans the experience, writes
          the code, and gives you a live preview in seconds.
        </p>
        <div className="relative w-full max-w-170 rounded-2xl border border-[#39305a] bg-[#171620] p-1 text-left shadow-[0_18px_60px_rgba(0,0,0,.24)] transition-colors focus-within:border-[#8174d0] focus-within:shadow-[0_0_0_3px_rgba(169,154,252,.12),0_18px_60px_rgba(0,0,0,.24)]">
          <div className="relative z-20 w-full rounded-xl bg-[#171620] p-4">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                promptForm.handleSubmit();
              }}
            >
              <promptForm.Field
                name="prompt"
                children={(field) => (
                  <div>
                    <textarea
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      value={field.state.value}
                      disabled={building}
                      aria-label="Describe what you want to build"
                      rows={4}
                      className="w-full resize-none bg-transparent px-1 py-1 text-sm leading-6 text-[#eeeaf5] outline-none placeholder:text-[#686574] disabled:cursor-not-allowed disabled:opacity-60"
                      placeholder="Describe what you want to build..."
                    />
                    <div className="mt-3 flex flex-col gap-3 border-t border-[#2e2b3a] pt-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-[11px] leading-5 text-[#777382]">
                        Be specific about the experience
                      </span>
                      <Button
                        type="submit"
                        disabled={building}
                        className="w-full bg-[#a99afc] px-4 py-2.5 text-[11px] font-bold text-[#1f1935] hover:bg-[#bdb1ff] sm:w-auto"
                      >
                        {building ? "Building..." : "Start building"}
                      </Button>
                    </div>
                  </div>
                )}
              />
            </form>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[10px] text-[#6f6d79]">
          <span>Try an idea</span>
          {starters.map((starter) => (
            <button
              key={starter}
              onClick={() =>
                promptForm.setFieldValue("prompt", choose(starter))
              }
              className="cursor-pointer rounded-full border border-[#2b2d37] bg-[#161820] px-2.5 py-1.5 text-[#96939f] hover:border-[#625789] hover:text-[#dbd5ee]"
            >
              {starter}
            </button>
          ))}
        </div>
      </section>

      <div className="relative z-10 mx-auto flex max-w-295 justify-between px-7 pb-7 text-[11px] text-[#676572]">
        <span>From idea to interface</span>
        <div>
          <b className="font-medium text-[#afa6dc]">01</b> Describe{" "}
          <i className="px-3 not-italic text-[#575362]">→</i>{" "}
          <b className="font-medium text-[#afa6dc]">02</b> Generate{" "}
          <i className="px-3 not-italic text-[#575362]">→</i>{" "}
          <b className="font-medium text-[#afa6dc]">03</b> Refine
        </div>
      </div>

      {authOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#08090d]/75 p-5 backdrop-blur-sm">
          <AuthCard onClose={() => setAuthOpen(false)} />
        </div>
      )}
    </main>
  );
}
