"use client";

import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { LockKeyhole, LogOut, Mail, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { getMe, signIn, signOut, signUp } from "../lib/auth";

type AuthCardProps = { onClose: () => void };

export function AuthCard({ onClose }: AuthCardProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const queryClient = useQueryClient();
  const me = useQuery({ queryKey: ["me"], queryFn: getMe });
  const mutation = useMutation({
    mutationFn: (values: { name?: string; email: string; password: string }) =>
      mode === "signup"
        ? signUp({ name: values.name ?? "", email: values.email, password: values.password })
        : signIn(values),
    onSuccess: (user) => {
      queryClient.setQueryData(["me"], user);
      toast.success(mode === "signup" ? "Account created." : "Welcome back.");
      onClose();
    },
    onError: (error) => {
      const message = (error as { response?: { data?: { error?: string } } }).response?.data?.error;
      toast.error(message || "Authentication failed.");
    },
  });
  const form = useForm({
    defaultValues: { name: "", email: "", password: "" },
    onSubmit: async ({ value }) => mutation.mutateAsync(value),
  });

  if (me.data) {
    return (
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#39305a] bg-[#14151d] text-left shadow-[0_24px_90px_rgba(0,0,0,.5)]">
        <div className="h-1 w-full bg-linear-to-r from-[#7d6de0] via-[#a99afc] to-[#75d8ad]" />
        <div className="p-7 sm:p-8">
          <button type="button" onClick={onClose} aria-label="Close account card" className="absolute right-5 top-5 grid size-8 place-items-center rounded-lg text-[#777580] transition hover:bg-[#211f2b] hover:text-white">
            <X size={16} />
          </button>
          <div className="grid size-12 place-items-center rounded-2xl border border-[#39305c] bg-[#211e36] text-[#a99afc]">
            <UserRound size={20} />
          </div>
          <p className="mt-6 text-[10px] font-semibold uppercase tracking-[.16em] text-[#aaa1d4]">Account</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-.03em] text-[#f4f2f7]">{me.data.name}</h2>
          <p className="mt-1 text-sm text-[#858291]">{me.data.email}</p>
          <div className="mt-6 rounded-xl border border-[#292b35] bg-[#111217] px-4 py-3 text-xs text-[#858291]">
            Your Forge account is ready to turn ideas into working products.
          </div>
        <button
          type="button"
          onClick={async () => {
            await signOut();
            queryClient.setQueryData(["me"], null);
            onClose();
          }}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#393444] px-4 py-3 text-sm font-medium text-[#d8d4e3] transition hover:border-[#5b4e8d] hover:bg-[#211f2b]"
        >
          <LogOut size={15} />
          Sign out
        </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#39305a] bg-[#14151d] text-left shadow-[0_24px_90px_rgba(0,0,0,.5)]">
      <div className="h-1 w-full bg-linear-to-r from-[#7d6de0] via-[#a99afc] to-[#75d8ad]" />
      <div className="p-7 sm:p-8">
        <button type="button" onClick={onClose} aria-label="Close authentication card" className="absolute right-5 top-5 grid size-8 place-items-center rounded-lg text-[#777580] transition hover:bg-[#211f2b] hover:text-white">
          <X size={16} />
        </button>
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[.16em] text-[#aaa1d4]">{mode === "signup" ? "Create your account" : "Welcome back"}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-.03em] text-[#f4f2f7]">{mode === "signup" ? "Start building" : "Sign in to Forge"}</h2>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#858291]">
          {mode === "signup" ? "Save your workspace and keep your product ideas moving." : "Continue building where you left off."}
        </p>
      <form
        className="mt-7 space-y-4"
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          form.handleSubmit();
        }}
      >
        {mode === "signup" && (
          <form.Field name="name">{(field) => <label className="relative block"><span className="sr-only">Name</span><UserRound className="pointer-events-none absolute left-3 top-3 text-[#656370]" size={15} /><input value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} placeholder="Your name" autoComplete="name" className="w-full rounded-xl border border-[#2e2b3a] bg-[#111217] py-3 pl-10 pr-3 text-sm text-[#eeeaf5] outline-none transition placeholder:text-[#656370] focus:border-[#8174d0] focus:ring-2 focus:ring-[#a99afc]/10" /></label>}</form.Field>
        )}
        <form.Field name="email">{(field) => <label className="relative block"><span className="sr-only">Email</span><Mail className="pointer-events-none absolute left-3 top-3 text-[#656370]" size={15} /><input type="email" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} placeholder="Email address" autoComplete="email" className="w-full rounded-xl border border-[#2e2b3a] bg-[#111217] py-3 pl-10 pr-3 text-sm text-[#eeeaf5] outline-none transition placeholder:text-[#656370] focus:border-[#8174d0] focus:ring-2 focus:ring-[#a99afc]/10" /></label>}</form.Field>
        <form.Field name="password">{(field) => <label className="relative block"><span className="sr-only">Password</span><LockKeyhole className="pointer-events-none absolute left-3 top-3 text-[#656370]" size={15} /><input type="password" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} placeholder={mode === "signup" ? "Password (8+ characters)" : "Password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} className="w-full rounded-xl border border-[#2e2b3a] bg-[#111217] py-3 pl-10 pr-3 text-sm text-[#eeeaf5] outline-none transition placeholder:text-[#656370] focus:border-[#8174d0] focus:ring-2 focus:ring-[#a99afc]/10" /></label>}</form.Field>
        <button type="submit" disabled={mutation.isPending} className="mt-2 w-full rounded-xl bg-[#a99afc] px-4 py-3 text-sm font-semibold text-[#1f1935] shadow-[0_8px_24px_rgba(169,154,252,.16)] transition hover:bg-[#bdb1ff] hover:shadow-[0_10px_28px_rgba(169,154,252,.25)] disabled:cursor-wait disabled:opacity-60">
          {mutation.isPending ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
        </button>
      </form>
      <div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-[.12em] text-[#4f4d58]">
        <span className="h-px flex-1 bg-[#292b35]" />
        <span>or</span>
        <span className="h-px flex-1 bg-[#292b35]" />
      </div>
      <button type="button" onClick={() => setMode(mode === "signup" ? "signin" : "signup")} className="w-full rounded-xl border border-[#292b35] px-4 py-3 text-center text-xs text-[#aaa1d4] transition hover:border-[#5b4e8d] hover:bg-[#211f2b] hover:text-[#d8d4e3]">
        {mode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}
      </button>
      <p className="mt-5 text-center text-[10px] leading-relaxed text-[#656370]">By continuing, you agree to keep your Forge account secure.</p>
      </div>
    </div>
  );
}
