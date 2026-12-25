"use client";

import { useEffect, useState } from "react";
import { useForm } from "@tanstack/react-form";
import Lightfall from "../components/Lightfall";
import "./globals.css";
import { usePromptStore } from "../store/PromptStore";
import { useRouter } from "next/navigation";
import { AuthCard } from "../components/AuthCard";
import { useProjectStore } from "../store/ProjectStore";
import { useCurrentUser } from "../lib/auth";
import { useAuthStore } from "../store/AuthStore";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import TemplateCard from "../components/NavComponents/TemplateCard";
import HowItWorksCard from "../components/NavComponents/HowItWorksCard";
import ProfileCard from "../components/NavComponents/ProfileCard";
import NavBar from "../components/NavComponents/NavBar";
import ProjectSideBar from "../components/ProjectSideBar";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import ChatInput from "../components/ChatInput";

const starters = ["Personal finance app", "Portfolio site", "Team workspace"];

export default function Page() {
  const router = useRouter();
  const [authOpen, setAuthOpen] = useState(false);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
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
      if (isPending) return;
      if (!user) {
        toast.warning("Please sign in to start building.", {
          action: {
            label: "Sign in",
            onClick: () => setAuthOpen(true),
          },
        });
        return;
      }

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
    <main className="relative isolate min-h-screen overflow-hidden bg-[#0d0f13] text-[#f4f2f7]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <Lightfall
          colors={["#a99afc", "#75d8ad", "#ffffff"]}
          backgroundColor="#625789"
          speed={0.3}
          streakCount={2}
          streakWidth={0.8}
          twinkle={0.3}
          backgroundGlow={0.1}
          headGlow={0.6}
          bloom={0.35}
          mouseInteraction
          holdToWarp
          intro
        />
      </div>

      {projects.length > 0 && (
        <ProjectSideBar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          router={router}
          projects={projects}
          openProject={openProject}
        />
      )}

      <NavBar
        setSidebarOpen={setSidebarOpen}
        projects={projects}
        user={user}
        isPending={isPending}
        setTemplatesOpen={setTemplatesOpen}
        setHowItWorksOpen={setHowItWorksOpen}
        setProfileBarOpen={setProfileBarOpen}
        setAuthOpen={setAuthOpen}
      />

      {profileBarOpen && (
        <ProfileCard
          setProfileBarOpen={setProfileBarOpen}
          user={user!}
          signout={signout}
          queryClient={queryClient}
        />
      )}

      {howItWorksOpen && (
        <HowItWorksCard setHowItWorksOpen={setHowItWorksOpen} />
      )}

      {templatesOpen && (
        <TemplateCard
          setTemplatesOpen={setTemplatesOpen}
          promptForm={promptForm}
          choose={choose}
        />
      )}

      <section className="relative z-10 flex min-h-[calc(100vh-140px)] flex-col items-center px-4 pb-14 pt-10 text-center sm:px-5 sm:pb-18 sm:pt-12">
        <Hero/>
        <ChatInput
          promptForm={promptForm}
          starters={starters}
          building={building}
          isPending={isPending}
          choose={choose}
        />
      </section>

      <Footer/>

      {authOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#08090d]/75 p-3 backdrop-blur-sm sm:p-5">
          <AuthCard onClose={() => setAuthOpen(false)} />
        </div>
      )}
    </main>
  );
}
