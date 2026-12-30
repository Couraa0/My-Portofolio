import { Skeleton } from "@/components/ui/skeleton";

/**
 * Route-level Skeleton for public Web Portfolio pages (/ , /about, /experience, /projects, /achievements, /contact).
 */
export function PortfolioPageSkeleton() {
  return (
    <div
      className="min-h-screen bg-background text-foreground px-4 sm:px-6 pt-20 sm:pt-24 lg:pt-[104px] pb-10 sm:pb-14"
      aria-busy="true"
      aria-label="Loading portfolio page"
    >
      {/* 3-Island Floating Studio Capsule Topbar Skeleton */}
      <div className="fixed top-3 sm:top-4 left-3.5 sm:left-6 right-3.5 sm:right-6 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="studio-floating-pill pl-1.5 pr-4 py-1.5 flex items-center gap-2.5">
            <Skeleton className="h-8 w-8 sm:h-9 sm:w-9 rounded-full" />
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>

          <div className="hidden lg:flex studio-floating-pill p-1.5 items-center gap-1.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton
                key={i}
                className={`h-8 w-20 rounded-full ${
                  i === 0 ? "bg-foreground/80" : ""
                }`}
              />
            ))}
          </div>

          <div className="studio-floating-pill p-1.5 flex items-center gap-1.5">
            <Skeleton className="hidden sm:block h-8 w-16 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
        </div>
      </div>

      {/* Main Studio Bento Hero & Cards Skeleton */}
      <div className="max-w-6xl mx-auto pt-4 sm:pt-6 space-y-6 sm:space-y-8">
        <div className="grid lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 studio-bento-card p-6 sm:p-8 space-y-5">
            <Skeleton className="h-7 w-44 rounded-full" />
            <div className="space-y-2.5">
              <Skeleton className="h-9 sm:h-11 w-3/4 rounded-xl" />
              <Skeleton className="h-9 sm:h-11 w-full rounded-xl" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-full rounded-md" />
              <Skeleton className="h-3.5 w-5/6 rounded-md" />
            </div>
            <div className="flex gap-2.5 pt-1">
              <Skeleton className="h-11 w-36 rounded-full" />
              <Skeleton className="h-11 w-28 rounded-full" />
            </div>
            <div className="grid grid-cols-3 gap-2.5 pt-3">
              <Skeleton className="h-20 rounded-[20px]" />
              <Skeleton className="h-20 rounded-[20px]" />
              <Skeleton className="h-20 rounded-[20px]" />
            </div>
          </div>

          <div className="lg:col-span-6 studio-bento-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-40 rounded-full" />
              <Skeleton className="h-8 w-20 rounded-full" />
            </div>
            <Skeleton className="w-full h-[220px] sm:h-[260px] rounded-[22px]" />
            <Skeleton className="w-full h-24 rounded-[20px]" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className={`studio-bento-card p-4 space-y-3 ${
                i > 0 ? "hidden sm:block" : ""
              }`}
            >
              <Skeleton className="h-36 w-full rounded-[18px]" />
              <Skeleton className="h-4 w-2/3 rounded-md" />
              <Skeleton className="h-3 w-full rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Route-level Skeleton matching Bio Link Hub (/bio and bio.* subdomain).
 */
export function BioPageSkeleton() {
  return (
    <div
      className="min-h-screen bg-background text-foreground transition-colors duration-300"
      aria-busy="true"
      aria-label="Loading bio hub"
    >
      {/* Floating Navbar Skeleton */}
      <div className="fixed top-0 left-0 right-0 z-40 px-3.5 sm:px-4 pt-3 sm:pt-4">
        <div className="max-w-[528px] lg:max-w-[1008px] mx-auto h-11 sm:h-12 rounded-full bg-white/90 dark:bg-slate-900/85 border border-white/80 dark:border-sky-400/20 px-3.5 sm:px-4 flex items-center justify-between shadow-lg">
          <Skeleton className="h-4 w-24 sm:w-28 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Skeleton className="hidden sm:block h-7 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-slate-200 dark:bg-slate-800" />
            <Skeleton className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </div>

      {/* Main 2-Col Grid */}
      <div className="w-full max-w-[560px] lg:max-w-[1040px] mx-auto px-3.5 sm:px-4 pt-[74px] pb-8 sm:pt-24 sm:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
          {/* Left: Profile ID Card Skeleton */}
          <div className="lg:col-span-5">
            <div className="rounded-[1.75rem] sm:rounded-[2rem] bg-white/95 dark:bg-[#08152e]/90 border border-white dark:border-sky-400/25 p-3.5 sm:p-6 space-y-3 sm:space-y-4 shadow-xl lg:min-h-[560px] flex flex-col justify-between">
              <div className="space-y-2.5 sm:space-y-3">
                <Skeleton className="h-1.5 sm:h-2 w-10 sm:w-12 mx-auto rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-5 sm:h-6 w-24 sm:w-28 rounded-full bg-slate-200 dark:bg-slate-800" />
                  <Skeleton className="h-5 sm:h-6 w-20 sm:w-24 rounded-full bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>

              <div className="space-y-3 sm:space-y-3.5">
                <div className="flex items-center gap-3 sm:gap-3.5">
                  <Skeleton className="w-[74px] h-[88px] sm:w-[96px] sm:h-[116px] rounded-2xl shrink-0 bg-slate-200 dark:bg-slate-800" />
                  <div className="flex-1 min-w-0 space-y-1.5 sm:space-y-2">
                    <Skeleton className="h-2.5 sm:h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                    <Skeleton className="h-4 sm:h-5 w-36 sm:w-40 rounded bg-slate-200 dark:bg-slate-800" />
                    <Skeleton className="h-6 w-full rounded-lg bg-slate-200 dark:bg-slate-800" />
                    <Skeleton className="h-2.5 sm:h-3 w-28 sm:w-32 rounded bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-11 sm:h-12 rounded-xl bg-slate-200 dark:bg-slate-800" />
                  ))}
                </div>

                <div className="space-y-2">
                  <Skeleton className="h-9 w-full rounded-full bg-blue-200/80 dark:bg-sky-900/50" />
                  <div className="grid grid-cols-2 gap-2">
                    <Skeleton className="h-8 rounded-full bg-slate-200 dark:bg-slate-800" />
                    <Skeleton className="h-8 rounded-full bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              </div>

              <Skeleton className="h-14 sm:h-20 w-full rounded-2xl bg-slate-200/90 dark:bg-slate-800" />
            </div>
          </div>

          {/* Right: Bio Links Skeleton */}
          <div className="lg:col-span-7 space-y-3 sm:space-y-3.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <Skeleton className="h-6 w-28 rounded-full bg-white/35 dark:bg-sky-500/20" />
              <Skeleton className="h-6 w-28 rounded-full bg-white/35 dark:bg-sky-500/20" />
            </div>

            <div className="rounded-3xl bg-white/95 dark:bg-[#08152e]/90 border border-white dark:border-sky-400/25 p-3.5 sm:p-4 space-y-2.5 sm:space-y-3 shadow-xl">
              <Skeleton className="h-6 sm:h-7 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="flex items-center gap-3 sm:gap-3.5">
                <Skeleton className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-slate-200 dark:bg-slate-800 shrink-0" />
                <div className="flex-1 space-y-1.5 sm:space-y-2">
                  <Skeleton className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />
                  <Skeleton className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className={`rounded-2xl bg-white/95 dark:bg-[#08152e]/90 border border-white dark:border-sky-400/25 p-3.5 sm:p-4 space-y-2.5 shadow-lg ${
                    i >= 2 ? "hidden sm:block" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-slate-200 dark:bg-slate-800 shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                      <Skeleton className="h-3 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                    </div>
                  </div>
                  <Skeleton className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Route-level Skeleton for Admin Panel & Auth Guard loading state.
 */
export function AdminPageSkeleton() {
  return (
    <div
      className="min-h-screen bg-[#f4f5f7] text-[#141417] flex flex-col"
      aria-busy="true"
      aria-label="Loading admin panel"
    >
      {/* Floating Top Pill Navbar Skeleton */}
      <header className="h-[64px] sm:h-[76px] px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 bg-white border border-[#ebecef] rounded-full px-2.5 py-1.5 shadow-2xs">
          <Skeleton className="w-8 h-8 rounded-full bg-zinc-200" />
          <Skeleton className="h-4 w-20 rounded-full bg-zinc-200" />
        </div>

        <div className="hidden lg:flex items-center gap-1.5 bg-white border border-[#ebecef] rounded-full p-1.5 shadow-2xs">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton
              key={i}
              className={`h-9 w-20 rounded-full ${
                i === 0 ? "bg-zinc-900/80" : "bg-zinc-100"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white border border-[#ebecef] rounded-full p-1.5 shadow-2xs">
            <Skeleton className="w-8 h-8 rounded-full bg-zinc-100" />
            <Skeleton className="w-8 h-8 rounded-full bg-zinc-100" />
            <Skeleton className="w-8 h-8 rounded-full bg-zinc-100" />
          </div>
          <div className="flex items-center gap-2 bg-white border border-[#ebecef] rounded-full p-1.5 pr-3 shadow-2xs">
            <Skeleton className="w-8 h-8 rounded-full bg-zinc-200" />
            <Skeleton className="hidden sm:block h-4 w-20 rounded-full bg-zinc-200" />
          </div>
        </div>
      </header>

      {/* Body: Left Floating Capsule Dock + Bento Workspace */}
      <div className="flex-1 flex min-w-0">
        <aside className="hidden lg:flex w-[84px] shrink-0 pl-5 pb-5 flex-col justify-between items-start gap-3">
          <div className="bg-white border border-[#ebecef] rounded-full p-1.5 space-y-1.5 shadow-2xs">
            <Skeleton className="w-9 h-9 rounded-full bg-zinc-100" />
            <Skeleton className="w-9 h-9 rounded-full bg-zinc-100" />
          </div>
          <div className="bg-white border border-[#ebecef] rounded-[30px] p-2 space-y-2 shadow-2xs">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton
                key={i}
                className={`w-10 h-10 rounded-full ${
                  i === 0 ? "bg-zinc-900/85" : "bg-zinc-100"
                }`}
              />
            ))}
          </div>
          <div className="bg-white border border-[#ebecef] rounded-full p-1.5 space-y-1.5 shadow-2xs">
            <Skeleton className="w-9 h-9 rounded-full bg-zinc-100" />
            <Skeleton className="w-9 h-9 rounded-full bg-zinc-100" />
          </div>
        </aside>

        <main className="flex-1 px-3.5 sm:px-6 pb-8 space-y-4 sm:space-y-5 max-w-[1540px] mx-auto w-full min-w-0">
          {/* Mobile / Tablet Hub Pill Bar Skeleton */}
          <div className="lg:hidden flex items-center gap-1.5 bg-white border border-[#ebecef] rounded-full p-1.5 shadow-2xs overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton
                key={i}
                className={`h-8 w-20 shrink-0 rounded-full ${
                  i === 0 ? "bg-zinc-900/80" : "bg-zinc-100"
                }`}
              />
            ))}
          </div>

          {/* Editorial Greeting Row */}
          <div className="flex items-end justify-between gap-4 pt-1">
            <div className="space-y-2 min-w-0">
              <Skeleton className="h-7 sm:h-8 w-48 sm:w-72 rounded-xl bg-zinc-200" />
              <Skeleton className="h-4 w-64 sm:w-96 max-w-full rounded-lg bg-zinc-200/70" />
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <Skeleton className="h-10 w-28 rounded-full bg-white border border-[#ebecef]" />
              <Skeleton className="h-10 w-28 rounded-full bg-zinc-900/80" />
            </div>
          </div>

          {/* 3-Col Finexy Hero Bento Row */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-4 bg-white rounded-[26px] border border-[#ebecef] p-6 space-y-4">
              <Skeleton className="h-4 w-32 rounded bg-zinc-100" />
              <Skeleton className="h-10 w-40 rounded-xl bg-zinc-200" />
              <div className="grid grid-cols-2 gap-2.5">
                <Skeleton className="h-11 rounded-full bg-zinc-900/80" />
                <Skeleton className="h-11 rounded-full bg-zinc-100" />
              </div>
              <Skeleton className="h-28 w-full rounded-[20px] bg-zinc-100" />
            </div>

            <div className="xl:col-span-4 bg-white rounded-[26px] border border-[#ebecef] p-3.5 grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className={`h-[154px] rounded-[22px] ${
                    i === 0 ? "bg-orange-400/35" : "bg-zinc-100"
                  }`}
                />
              ))}
            </div>

            <div className="xl:col-span-4 bg-white rounded-[26px] border border-[#ebecef] p-6 space-y-4">
              <Skeleton className="h-5 w-40 rounded bg-zinc-200" />
              <Skeleton className="h-52 w-full rounded-[20px] bg-zinc-100" />
            </div>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-4 space-y-5">
              <div className="bg-white rounded-[26px] border border-[#ebecef] p-6 space-y-3">
                <Skeleton className="h-5 w-44 rounded bg-zinc-200" />
                <Skeleton className="h-4 w-full rounded-full bg-zinc-100" />
              </div>
              <div className="bg-white rounded-[26px] border border-[#ebecef] p-6 space-y-3">
                <Skeleton className="h-5 w-36 rounded bg-zinc-200" />
                <div className="grid grid-cols-2 gap-3">
                  <Skeleton className="h-36 rounded-[22px] bg-zinc-900/80" />
                  <Skeleton className="h-36 rounded-[22px] bg-orange-400/35" />
                </div>
              </div>
            </div>
            <div className="xl:col-span-8 bg-white rounded-[26px] border border-[#ebecef] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-44 rounded bg-zinc-200" />
                <Skeleton className="h-9 w-48 rounded-full bg-zinc-100" />
              </div>
              {Array.from({ length: 5 }).map((_, j) => (
                <Skeleton key={j} className="h-12 w-full rounded-xl bg-zinc-100" />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

/**
 * Reusable Skeleton for Web Portfolio split-view sections (Achievements, Experience).
 */
export function SplitDeckSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 max-w-6xl mx-auto items-stretch" aria-busy="true">
      <div className="lg:col-span-5 studio-bento-card p-4 sm:p-5 flex flex-col justify-between gap-3 lg:h-[540px]">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <Skeleton className="h-4 w-32 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <div className="flex-1 flex flex-col gap-2.5 overflow-hidden">
          {Array.from({ length: Math.min(rows, 5) }).map((_, i) => (
            <div
              key={i}
              className={`studio-subcard p-3.5 flex items-center gap-3 ${
                i >= 3 ? "hidden lg:flex" : ""
              }`}
            >
              <Skeleton className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-3/4 rounded" />
                <Skeleton className="h-3 w-1/2 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="hidden lg:flex lg:col-span-7 studio-bento-card p-5 sm:p-6 flex-col justify-between gap-4 lg:h-[540px]">
        <div className="flex items-start gap-3.5 pb-3.5 border-b border-border">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-28 rounded-full" />
            <Skeleton className="h-5 w-3/4 rounded" />
            <Skeleton className="h-3.5 w-1/2 rounded" />
          </div>
          <Skeleton className="w-11 h-11 rounded-xl shrink-0" />
        </div>
        <Skeleton className="flex-1 w-full rounded-[18px]" />
        <div className="pt-3 border-t border-border flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/**
 * Reusable Skeleton for LazyViewportSection placeholders on the Home page.
 */
export function SectionBlockSkeleton({
  variant = "cards",
}: {
  variant?: "cards" | "skills" | "projects" | "achievements" | "social" | "terminal";
}) {
  return (
    <section className="py-8 sm:py-12" aria-busy="true">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-6 sm:space-y-8">
        <div className="flex flex-col items-center text-center space-y-2.5 sm:space-y-3">
          <Skeleton className="h-5 sm:h-6 w-28 sm:w-32 rounded-full" />
          <Skeleton className="h-7 sm:h-9 w-56 sm:w-80 rounded-xl" />
          <Skeleton className="h-3.5 sm:h-4 w-64 sm:w-96 rounded-md" />
        </div>

        {variant === "skills" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={`rounded-2xl border border-border/60 bg-card p-4 sm:p-5 space-y-3.5 sm:space-y-4 ${
                  i >= 2 ? "hidden sm:block" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl" />
                  <Skeleton className="h-5 w-32 rounded" />
                </div>
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Skeleton key={j} className="h-6 sm:h-7 w-14 sm:w-16 rounded-full" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {(variant === "cards" || variant === "projects" || variant === "social") && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className={`rounded-2xl border border-border/60 bg-card overflow-hidden ${
                  i > 0 ? "hidden sm:block" : ""
                }`}
              >
                <Skeleton className="h-40 sm:h-48 w-full rounded-none" />
                <div className="p-4 sm:p-5 space-y-2.5 sm:space-y-3">
                  <Skeleton className="h-5 w-3/4 rounded" />
                  <Skeleton className="h-3 w-full rounded" />
                  <Skeleton className="h-3 w-2/3 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {variant === "achievements" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className={`rounded-2xl border border-border/60 bg-card p-4 sm:p-5 space-y-3 ${
                  i > 0 ? "hidden sm:block" : ""
                }`}
              >
                <Skeleton className="h-32 sm:h-36 w-full rounded-xl" />
                <Skeleton className="h-4 w-1/3 rounded-full" />
                <Skeleton className="h-5 w-4/5 rounded" />
              </div>
            ))}
          </div>
        )}

        {variant === "terminal" && (
          <div className="max-w-4xl mx-auto rounded-2xl border border-border/60 bg-card p-4 sm:p-6 space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <Skeleton className="w-3 h-3 rounded-full" />
                <Skeleton className="w-3 h-3 rounded-full" />
                <Skeleton className="w-3 h-3 rounded-full" />
              </div>
              <Skeleton className="h-4 w-28 sm:w-36 rounded" />
            </div>
            <Skeleton className="h-[220px] sm:h-[320px] w-full rounded-xl" />
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Reusable Skeleton for Admin data lists & tables (renders mobile cards < md, table >= md).
 */
export function AdminTableSkeleton({
  rows = 6,
  columns = 6,
  insideTbody = false,
}: {
  rows?: number;
  columns?: number;
  insideTbody?: boolean;
}) {
  if (insideTbody) {
    return (
      <>
        {Array.from({ length: rows }).map((_, r) => (
          <tr key={r}>
            {Array.from({ length: columns }).map((_, c) => (
              <td key={c}>
                <Skeleton
                  className={`h-4 rounded bg-slate-200/80 ${
                    c === 0 ? "w-20" : c === columns - 1 ? "w-14 ml-auto" : "w-full"
                  }`}
                />
              </td>
            ))}
          </tr>
        ))}
      </>
    );
  }

  const mobileCount = Math.min(rows, 4);

  return (
    <div aria-busy="true">
      {/* Mobile Card List Skeleton */}
      <div className="md:hidden space-y-3">
        {Array.from({ length: mobileCount }).map((_, i) => (
          <div key={i} className="admin-mobile-card space-y-3">
            <div className="flex items-start gap-3">
              <Skeleton className="w-11 h-11 rounded-xl bg-slate-200 shrink-0" />
              <div className="flex-1 min-w-0 space-y-2">
                <Skeleton className="h-4 w-3/4 rounded bg-slate-200" />
                <Skeleton className="h-3.5 w-1/2 rounded bg-slate-100" />
                <Skeleton className="h-3 w-2/3 rounded bg-slate-100" />
              </div>
              <Skeleton className="w-8 h-8 rounded-lg bg-slate-100 shrink-0" />
            </div>
            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Skeleton className="w-7 h-7 rounded-lg bg-slate-100" />
                <Skeleton className="w-8 h-8 rounded-lg bg-slate-100" />
                <Skeleton className="w-8 h-8 rounded-lg bg-slate-100" />
              </div>
              <div className="flex items-center gap-1.5">
                <Skeleton className="w-8 h-8 rounded-lg bg-slate-100" />
                <Skeleton className="w-8 h-8 rounded-lg bg-slate-100" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table Skeleton */}
      <div className="table-wrap hidden md:block">
        <table className="data-table">
          <thead>
            <tr>
              {Array.from({ length: columns }).map((_, c) => (
                <th key={c}>
                  <Skeleton className="h-3.5 w-16 rounded bg-slate-200" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, r) => (
              <tr key={r}>
                {Array.from({ length: columns }).map((_, c) => (
                  <td key={c}>
                    <Skeleton
                      className={`h-4 rounded bg-slate-200/80 ${
                        c === 0
                          ? "h-10 w-10 rounded-lg"
                          : c === columns - 1
                            ? "w-16"
                            : "w-full max-w-[160px]"
                      }`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Reusable Skeleton for Admin card-based management views (Guestbook, Social Feed, CV, Maintenance).
 */
export function AdminCardsGridSkeleton({
  count = 4,
  columns = "grid-cols-1 md:grid-cols-2",
}: {
  count?: number;
  columns?: string;
}) {
  return (
    <div className={`grid ${columns} gap-3 sm:gap-4`} aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3 sm:space-y-4 shadow-sm ${
            i >= 3 ? "hidden sm:block" : ""
          }`}
        >
          <div className="flex items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <Skeleton className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-200 shrink-0" />
              <div className="space-y-1.5 min-w-0">
                <Skeleton className="h-4 w-28 sm:w-32 rounded bg-slate-200" />
                <Skeleton className="h-3 w-20 rounded bg-slate-100" />
              </div>
            </div>
            <Skeleton className="h-5 sm:h-6 w-14 sm:w-16 rounded-full bg-slate-100 shrink-0" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-full rounded bg-slate-100" />
            <Skeleton className="h-3.5 w-4/5 rounded bg-slate-100" />
          </div>
          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
            <Skeleton className="h-8 w-20 sm:w-24 rounded-lg bg-slate-100" />
            <div className="flex items-center gap-1.5">
              <Skeleton className="h-8 w-8 rounded-lg bg-slate-100" />
              <Skeleton className="h-8 w-8 rounded-lg bg-slate-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
