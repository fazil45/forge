"use client";

import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type SyntheticEvent } from "react";
import { LockKeyhole, Mail, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "../store/AuthStore";
import { isAxiosError } from "axios";
import SpecularButton from "./SpecularButton";

type AuthCardProps = { onClose: () => void };

export function AuthCard({ onClose }: AuthCardProps) {
  const { signin, signup } = useAuthStore();
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (values: { name?: string; email: string; password: string }) =>
      mode === "signup"
        ? signup(values.name ?? "", values.email, values.password)
        : signin(values.email, values.password),

    onSuccess: async () => {
      if (mode === "signup") {
        form.setFieldValue("name", "");
        form.setFieldValue("password", "");
        setMode("signin");
        toast.success("Account created. Sign in to continue.");
        return;
      }

      await queryClient.invalidateQueries({
        queryKey: ["current-user"],
      });
      toast.success("Welcome back.");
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

  const switchMode = (nextMode: "signin" | "signup") => {
    if (mutation.isPending) return;
    mutation.reset();
    setMode(nextMode);
  };

  return (
    <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-2xl border border-[#39305a] bg-[#14151d] text-left shadow-[0_24px_90px_rgba(0,0,0,.5)]">
      <div className="h-1 w-full bg-linear-to-r from-[#7d6de0] via-[#a99afc] to-[#75d8ad]" />
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#aaa1d4]">
              {mode === "signup" ? "Create your account" : "Welcome back"}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-.03em] text-[#f4f2f7]">
              {mode === "signup" ? "Start building" : "Sign in to Forge"}
            </h2>
          </div>
          <SpecularButton
            type="button"
            onClick={onClose}
            aria-label="Close authentication card"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-[#777580] transition hover:bg-[#211f2b] hover:text-white"
          >
            <X size={16} />
          </SpecularButton>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[#858291]">
          {mode === "signup"
            ? "Save your workspace and keep your ideas moving."
            : "Continue building where you left off."}
        </p>
        <form
          className="mt-6 space-y-4"
          onSubmit={(event: SyntheticEvent<HTMLFormElement>) => {
            event.preventDefault();
            form.handleSubmit();
          }}
        >
          {mode === "signup" && (
            <form.Field name="name">
              {(field) => (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-2 block text-xs font-medium text-[#c8c4d2]"
                  >
                    Your name
                  </label>
                  <div className="relative">
                    <UserRound
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#656370]"
                      size={15}
                    />
                    <input
                      id="auth-name"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Your name"
                      autoComplete="name"
                      required
                      disabled={mutation.isPending}
                      className="w-full rounded-xl border border-[#2e2b3a] bg-[#111217] py-3 pl-10 pr-3 text-sm text-[#eeeaf5] outline-none transition placeholder:text-[#656370] focus:border-[#8174d0] focus:ring-2 focus:ring-[#a99afc]/10 disabled:opacity-60"
                    />
                  </div>
                </div>
              )}
            </form.Field>
          )}
          <form.Field name="email">
            {(field) => (
              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-2 block text-xs font-medium text-[#c8c4d2]"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#656370]"
                    size={15}
                  />
                  <input
                    id="auth-email"
                    type="email"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Email address"
                    autoComplete="email"
                    required
                    disabled={mutation.isPending}
                    className="w-full rounded-xl border border-[#2e2b3a] bg-[#111217] py-3 pl-10 pr-3 text-sm text-[#eeeaf5] outline-none transition placeholder:text-[#656370] focus:border-[#8174d0] focus:ring-2 focus:ring-[#a99afc]/10 disabled:opacity-60"
                  />
                </div>
              </div>
            )}
          </form.Field>
          <form.Field name="password">
            {(field) => (
              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-2 block text-xs font-medium text-[#c8c4d2]"
                >
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#656370]"
                    size={15}
                  />
                  <input
                    id="auth-password"
                    type="password"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder={
                      mode === "signup" ? "Password (8+ characters)" : "Password"
                    }
                    autoComplete={
                      mode === "signup" ? "new-password" : "current-password"
                    }
                    minLength={mode === "signup" ? 8 : undefined}
                    required
                    disabled={mutation.isPending}
                    className="w-full rounded-xl border border-[#2e2b3a] bg-[#111217] py-3 pl-10 pr-3 text-sm text-[#eeeaf5] outline-none transition placeholder:text-[#656370] focus:border-[#8174d0] focus:ring-2 focus:ring-[#a99afc]/10 disabled:opacity-60"
                  />
                </div>
              </div>
            )}
          </form.Field>
          <SpecularButton
            type="submit"
            disabled={mutation.isPending}
            aria-busy={mutation.isPending}
            className="mt-2 w-full rounded-xl bg-[#8b78f6] px-4 py-3 text-sm font-semibold text-[#1f1935] shadow-[0_8px_24px_rgba(139,120,246,.2)] transition hover:bg-[#9b8af6] hover:shadow-[0_10px_28px_rgba(139,120,246,.3)] disabled:cursor-wait disabled:opacity-60"
          >
            {mutation.isPending
              ? "Please wait…"
              : mode === "signup"
                ? "Create account"
                : "Sign in"}
          </SpecularButton>
        </form>
        <p className="mt-5 text-center text-xs text-[#777382]">
          {mode === "signup"
            ? "Already have an account?"
            : "New to Forge?"}{" "}
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={() => switchMode(mode === "signup" ? "signin" : "signup")}
            className="inline rounded-md px-1 py-1 font-medium text-[#b8afff] hover:text-white"
          >
            {mode === "signup" ? "Sign in" : "Create an account"}
          </button>
        </p>
      </div>
    </div>
  );
}
