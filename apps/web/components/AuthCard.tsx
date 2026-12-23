"use client";

import { useForm } from "@tanstack/react-form";
import { useMutation,  useQueryClient } from "@tanstack/react-query";
import { FormEvent, SyntheticEvent, useState } from "react";
import { LockKeyhole, LogOut, Mail, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "../store/AuthStore";
import { isAxiosError } from "axios";

type AuthCardProps = { onClose: () => void };

export function AuthCard({ onClose }: AuthCardProps) {
  const {  signin, signup } = useAuthStore();
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (values: { name?: string; email: string; password: string }) =>
      mode === "signup"
        ? signup(values.name ?? "", values.email, values.password)
        : signin(values.email, values.password),

    onSuccess: async (user) => {
      await queryClient.invalidateQueries({
        queryKey: ["current-user"],
      });
      toast.success(mode === "signup" ? "Account created." : "Welcome back.");
      onClose();
    },
    onError: (error) => {
      console.error("Auth error:", error);
      if (isAxiosError(error)) {
        const serverMessage =
          error.response?.data?.message ||
          error.response?.data?.error ||
          (Array.isArray(error.response?.data?.errors)
            ? error.response.data.errors[0]?.message
            : null);

        toast.error(serverMessage || "Invalid email or password.");
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    },
  });

  const form = useForm({
    defaultValues: { name: "", email: "", password: "" },
    onSubmit: async ({ value }) => mutation.mutateAsync(value),
  });

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#39305a] bg-[#14151d] text-left shadow-[0_24px_90px_rgba(0,0,0,.5)]">
      <div className="h-1 w-full bg-linear-to-r from-[#7d6de0] via-[#a99afc] to-[#75d8ad]" />
      <div className="p-7 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication card"
          className="absolute right-5 top-5 grid size-8 place-items-center rounded-lg text-[#777580] transition hover:bg-[#211f2b] hover:text-white"
        >
          <X size={16} />
        </button>
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[.16em] text-[#aaa1d4]">
          {mode === "signup" ? "Create your account" : "Welcome back"}
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-.03em] text-[#f4f2f7]">
          {mode === "signup" ? "Start building" : "Sign in to Forge"}
        </h2>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#858291]">
          {mode === "signup"
            ? "Save your workspace and keep your product ideas moving."
            : "Continue building where you left off."}
        </p>
        <form
          className="mt-7 space-y-4"
          onSubmit={(event: SyntheticEvent<HTMLFormElement>) => {
            event.preventDefault();
            form.handleSubmit();
          }}
        >
          {mode === "signup" && (
            <form.Field name="name">
              {(field) => (
                <label className="relative block">
                  <span className="sr-only">Name</span>
                  <UserRound
                    className="pointer-events-none absolute left-3 top-3 text-[#656370]"
                    size={15}
                  />
                  <input
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    className="w-full rounded-xl border border-[#2e2b3a] bg-[#111217] py-3 pl-10 pr-3 text-sm text-[#eeeaf5] outline-none transition placeholder:text-[#656370] focus:border-[#8174d0] focus:ring-2 focus:ring-[#a99afc]/10"
                  />
                </label>
              )}
            </form.Field>
          )}
          <form.Field name="email">
            {(field) => (
              <label className="relative block">
                <span className="sr-only">Email</span>
                <Mail
                  className="pointer-events-none absolute left-3 top-3 text-[#656370]"
                  size={15}
                />
                <input
                  type="email"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Email address"
                  autoComplete="email"
                  className="w-full rounded-xl border border-[#2e2b3a] bg-[#111217] py-3 pl-10 pr-3 text-sm text-[#eeeaf5] outline-none transition placeholder:text-[#656370] focus:border-[#8174d0] focus:ring-2 focus:ring-[#a99afc]/10"
                />
              </label>
            )}
          </form.Field>
          <form.Field name="password">
            {(field) => (
              <label className="relative block">
                <span className="sr-only">Password</span>
                <LockKeyhole
                  className="pointer-events-none absolute left-3 top-3 text-[#656370]"
                  size={15}
                />
                <input
                  type="password"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder={
                    mode === "signup" ? "Password (8+ characters)" : "Password"
                  }
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                  className="w-full rounded-xl border border-[#2e2b3a] bg-[#111217] py-3 pl-10 pr-3 text-sm text-[#eeeaf5] outline-none transition placeholder:text-[#656370] focus:border-[#8174d0] focus:ring-2 focus:ring-[#a99afc]/10"
                />
              </label>
            )}
          </form.Field>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="mt-2 w-full rounded-xl bg-[#a99afc] px-4 py-3 text-sm font-semibold text-[#1f1935] shadow-[0_8px_24px_rgba(169,154,252,.16)] transition hover:bg-[#bdb1ff] hover:shadow-[0_10px_28px_rgba(169,154,252,.25)] disabled:cursor-wait disabled:opacity-60"
          >
            {mutation.isPending
              ? "Please wait…"
              : mode === "signup"
                ? "Create account"
                : "Sign in"}
          </button>
        </form>
        <div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-[.12em] text-[#4f4d58]">
          <span className="h-px flex-1 bg-[#292b35]" />
          <span>or</span>
          <span className="h-px flex-1 bg-[#292b35]" />
        </div>
        <button
          type="button"
          onClick={() => setMode(mode === "signup" ? "signin" : "signup")}
          className="w-full rounded-xl border border-[#292b35] px-4 py-3 text-center text-xs text-[#aaa1d4] transition hover:border-[#5b4e8d] hover:bg-[#211f2b] hover:text-[#d8d4e3]"
        >
          {mode === "signup"
            ? "Already have an account? Sign in"
            : "New here? Create an account"}
        </button>
        <p className="mt-5 text-center text-[10px] leading-relaxed text-[#656370]">
          By continuing, you agree to keep your Forge account secure.
        </p>
      </div>
    </div>
  );
}
