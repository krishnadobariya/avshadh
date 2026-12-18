import { cn } from "@/utils/cn";

const VARIANTS = {
  primary:
    "bg-[#245C28] text-white hover:bg-[#183F20] focus-visible:ring-[#245C28]",
  secondary:
    "bg-[#C6A64B] text-[#183F20] hover:bg-[#b5953d] focus-visible:ring-[#C6A64B]",
  cream:
    "bg-[#F7F7EF] text-[#183F20] border border-[#C6A64B]/40 hover:bg-[#efefe2] focus-visible:ring-[#245C28]",
  outline:
    "border border-[#245C28]/30 bg-white text-[#183F20] hover:bg-[#F7F7EF] focus-visible:ring-[#245C28]",
  ghost:
    "bg-transparent text-stone-700 hover:bg-[#F7F7EF] focus-visible:ring-[#245C28]",
  danger:
    "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600",
};

const SIZES = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-10 px-4.5 text-sm",
  lg: "h-12 px-6 text-base",
};

export function Button({
  children,
  className,
  variant = "primary",
  size = "md",
  type = "button",
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
