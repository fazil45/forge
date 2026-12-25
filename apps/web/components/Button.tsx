import SpecularButton from "./SpecularButton";

export function Button({
  children,
  className = "",
  type = "submit",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  children: React.ReactNode;
}) {
  return (
    <SpecularButton
      type={type}
      tint="#8b78f6"
      tintOpacity={0.12}
      textColor="#1f1935"
      lineColor="#e9e5ff"
      baseColor="#8b78f6"
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#bdb1ff]/40 bg-[#8b78f6] px-3.5 py-2.5 text-sm font-semibold text-[#1f1935] shadow-[0_8px_24px_rgba(139,120,246,.22)] outline-none transition-[background-color,border-color,box-shadow,transform] duration-200 ease-out hover:border-[#e1dcff]/70 hover:bg-[#9b8af6] hover:shadow-[0_10px_28px_rgba(139,120,246,.32)] active:translate-y-px active:shadow-[0_4px_14px_rgba(139,120,246,.22)] focus-visible:ring-2 focus-visible:ring-[#8b78f6]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#171620] disabled:cursor-not-allowed disabled:border-[#827aa5]/30 disabled:bg-[#5d5873] disabled:text-[#c2bdd3] disabled:shadow-none disabled:hover:bg-[#5d5873] disabled:hover:shadow-none ${className}`}
      {...props}
    >
      {children}
    </SpecularButton>
  );
}
