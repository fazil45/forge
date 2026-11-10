"use client";

import { useForm } from "@tanstack/react-form";
import { Button } from "../components/Button";
import "./globals.css";
import { usePromptStore } from "../store/PromptStore";
import { useRouter } from "next/navigation";

const starters = ["Personal finance app", "Portfolio site", "Team workspace"];

export default function Page() {
  const router = useRouter();
  const {
    building,
    findTemplate,
    setBuilding,
    setMessage,
    startChat,
  } = usePromptStore();
  const choose = (name: string) =>
    name === "Personal finance app"
      ? "A calm personal finance app with spending insights and savings goals."
      : name === "Portfolio site"
        ? "A bold portfolio site for a product designer with selected work and a contact form."
        : "A lightweight project management app for a distributed team.";

  const promptForm = useForm({
    defaultValues: {
      prompt: "",
    },
    onSubmit: async ({ value }) => {
      console.log(value);
      const prompt = value.prompt.trim();

      if (!prompt) return;

      try {
        setMessage(prompt);
        setBuilding(true);
        const messages = await findTemplate(prompt);
        setBuilding(false);

        if (!messages) return;
        let streamedMessage = "";
        await startChat(
          messages,
          (chunk) => {
            streamedMessage += chunk as string;
            setMessage(streamedMessage);
          },
          new AbortController().signal,
        );
        router.push("/builder");
      } catch (error) {
        console.log(error);
      }
    },
  });
  return (
    <main className="min-h-screen relative overflow-hidden bg-[radial-gradient(circle_at_50%_18%,#272043_0,transparent_34%),radial-gradient(circle_at_90%_80%,#17172a_0,transparent_30%),#0d0f13] text-[#f4f2f7]">
      <div className="bg-[#231D3C] -top-15 right-1/3 h-[45%] rounded-full blur-2xl w-[35%] absolute" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="background-shine absolute -left-[18%] top-[8%] h-130 w-130 rounded-full" />
        <div className="absolute -right-[12%] top-[42%] h-105 w-105 rounded-full bg-[#302866]/25 blur-3xl" />
        <span className="star-dot star-dot-one absolute left-[14%] top-[24%]" />
        <span className="star-dot star-dot-two absolute right-[18%] top-[17%]" />
        <span className="star-dot star-dot-three absolute right-[9%] top-[68%]" />
        <span className="star-dot star-dot-four absolute left-[24%] top-[78%]" />
        <span className="star-dot star-dot-five absolute left-[7%] top-[55%]" />
        <span className="star-dot star-dot-six absolute left-[42%] top-[12%]" />
        <span className="star-dot star-dot-seven absolute right-[34%] top-[82%]" />
        <span className="star-dot star-dot-eight absolute right-[5%] top-[35%]" />
      </div>
      <header className="relative z-10 mx-auto flex h-18 max-w-295 items-center justify-between px-7">
        <div className="flex items-center gap-2.5">
          <span className="text-[18px] font-bold tracking-[-.03em]">
            Forge<span className="text-[#a99afc]">.</span>
          </span>
        </div>
        <nav className="flex items-center gap-6 text-xs text-[#858291]">
          <button className="cursor-pointer hover:text-white">Templates</button>
          <button className="cursor-pointer hover:text-white">
            How it works
          </button>
          <button className="cursor-pointer rounded-md border border-[#393444] px-3 py-2 text-[#d8d4e3]">
            Sign in
          </button>
        </nav>
      </header>
      <section className="relative z-10 flex min-h-[calc(100vh-140px)] flex-col items-center px-5 pb-18 pt-12 text-center">
        <div className="flex items-center gap-2 rounded-full border border-[#39305c] bg-[#1c1930] px-3 py-2 text-[10px] uppercase tracking-[.08em] text-[#aaa1d4]">
          <span className="size-1.5 rounded-full bg-[#75d8ad] shadow-[0_0_10px_#75d8ad]" />{" "}
          AI-powered product builder
        </div>
        <div className="relative">
          <div className="absolute w-px h-36 bg-linear-to-b from-neutral-700 via-[#5960BF] to-neutral-700 left-1 top-12" />
          <div className="absolute w-px h-36 bg-linear-to-b from-neutral-700 via-[#5960BF] to-neutral-700 right-1 top-12" />
          <h1 className="my-7 text-[clamp(42px,6vw,76px)] font-bold leading-[.98] tracking-[-.065em] mx-36">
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
              onSubmit={(e) => {
                e.preventDefault();
                promptForm.handleSubmit();
              }}
            >
              <promptForm.Field
                name="prompt"
                children={(field) => (
                  <div>
                    <textarea
                      onChange={(e) => {
                        field.handleChange(e.target.value);
                      }}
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
          {starters.map((s) => (
            <button
              key={s}
              onClick={() => promptForm.setFieldValue("prompt", choose(s))}
              className="cursor-pointer rounded-full border border-[#2b2d37] bg-[#161820] px-2.5 py-1.5 text-[#96939f] hover:border-[#625789] hover:text-[#dbd5ee]"
            >
              {s}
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
    </main>
  );
}
