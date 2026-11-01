export function Button({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  children: React.ReactNode;
}) {
  return (
    <button
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#c5baff]/30 bg-[#a99afc] px-3.5 py-2.5 text-sm font-semibold text-[#1f1935] shadow-[0_8px_24px_rgba(169,154,252,.18)] outline-none transition-[background-color,border-color,box-shadow,transform] duration-200 ease-out hover:border-[#d8d1ff]/60 hover:bg-[#bdb1ff] hover:shadow-[0_10px_28px_rgba(169,154,252,.28)] active:translate-y-px active:shadow-[0_4px_14px_rgba(169,154,252,.18)] focus-visible:ring-2 focus-visible:ring-[#a99afc]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#171620] disabled:cursor-not-allowed disabled:border-[#827aa5]/30 disabled:bg-[#5d5873] disabled:text-[#c2bdd3] disabled:shadow-none disabled:hover:bg-[#5d5873] disabled:hover:shadow-none ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
