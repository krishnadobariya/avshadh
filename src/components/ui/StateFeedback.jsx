import { AlertTriangle, Loader2, PackageOpen } from "lucide-react";
import { cn } from "@/utils/cn";

export function LoadingState({ label = "Loading...", className }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-stone-200 bg-white p-12 text-center",
        className
      )}
    >
      <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
      <p className="text-sm font-medium text-stone-600">{label}</p>
    </div>
  );
}

export function EmptyState({
  title = "No items found",
  description = "Records will appear here once added to the database.",
  action = null,
  icon: Icon = PackageOpen,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-stone-300 bg-stone-50/70 p-12 text-center",
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-stone-900">{title}</h3>
      <p className="max-w-md text-sm text-stone-600">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We could not load this data right now. Please try again.",
  action = null,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50/60 p-10 text-center",
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-red-900">{title}</h3>
      <p className="max-w-md text-sm text-red-700">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
