import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function AdminPageHeader({
  badge,
  title,
  description,
  icon: Icon,
  backHref,
  backLabel = "Back",
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#183F20] p-7 text-white shadow-lg sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#E2B448]/15 blur-3xl"
      />
      <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B448]/35 bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E2B448]">
            {Icon ? <Icon className="h-3 w-3" /> : null}
            {badge}
          </span>
          <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 text-xs text-[#F7F7EF]/80 sm:text-sm">
              {description}
            </p>
          ) : null}
        </div>

        {backHref ? (
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 self-start rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#183F20] sm:self-center"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {backLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
