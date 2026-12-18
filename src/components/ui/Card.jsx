import { cn } from "@/utils/cn";

export function Card({ children, className, ...props }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-stone-200 bg-white shadow-sm",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return <div className={cn("p-6 pb-3", className)}>{children}</div>;
}

export function CardContent({ children, className }) {
  return <div className={cn("p-6 pt-0", className)}>{children}</div>;
}
