import { Skeleton } from "@/components/ui/skeleton";

/**
 * Left-aligned Executive Studio SectionHeader skeleton (matches SectionHeader.tsx 1:1).
 */
export function SectionHeaderSkeleton({
  withMascot = true,
  className = "mb-4 sm:mb-6",
}: {
  withMascot?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex items-center justify-between gap-3 sm:gap-4 ${className}`} aria-hidden="true">
      <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
        <Skeleton className="w-8 h-8 sm:w-10 sm:h-10 rounded-[11px] sm:rounded-[14px] shrink-0 mt-0.5" />
        <div className="space-y-1.5 sm:space-y-2 min-w-0 flex-1">
          <Skeleton className="h-5 sm:h-7 w-40 sm:w-60 rounded-xl" />
          <Skeleton className="h-3 sm:h-3.5 w-56 sm:w-96 max-w-full rounded-lg" />
          <div className="flex items-center gap-1.5 pt-0.5">
            <Skeleton className="h-[3px] sm:h-1 w-6 sm:w-7 rounded-full" />
            <Skeleton className="h-[3px] sm:h-1 w-2 rounded-full" />
          </div>
        </div>
      </div>
      {withMascot && (
        <Skeleton className="hidden md:block w-11 h-11 rounded-2xl shrink-0" />
      )}
    </div>
  );
}

/**
 * Reusable 3-column Project Bento Grid Skeleton (matches ProjectCard in Projects.tsx 1:1).
 */
export function ProjectGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5 items-stretch" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`studio-bento-card p-3 sm:p-3.5 flex flex-col h-full ${
            i >= 3 ? "hidden sm:flex" : ""
          }`}
        >
          <Skeleton className="h-36 sm:h-44 w-full rounded-[14px] sm:rounded-[18px] shrink-0" />
          <div className="pt-3 sm:pt-3.5 px-1 pb-0.5 flex flex-col flex-1 space-y-2 sm:space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-4 w-3/4 rounded-lg" />
              <Skeleton className="h-4 w-4 rounded-md shrink-0" />
            </div>
            <div className="space-y-1.5">
              <Skeleton className="h-3 w-full rounded-md" />
              <Skeleton className="h-3 w-11/12 rounded-md" />
              <Skeleton className="h-3 w-2/3 rounded-md" />
            </div>
            <div className="flex-1" />
            <div className="flex flex-wrap gap-1.5 pt-2.5 sm:pt-3 border-t border-border">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Reusable Featured Project 12-Col Spotlight Skeleton (matches FeaturedProjects.tsx 1:1).
 */
export function FeaturedSpotlightSkeleton() {
  return (
    <div className="space-y-3.5 sm:space-y-5" aria-busy="true">
      <div className="studio-bento-card p-3 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-5 items-stretch">
        <Skeleton className="md:col-span-7 h-[168px] sm:h-[250px] md:min-h-[290px] w-full rounded-[14px] sm:rounded-[18px]" />
        <div className="md:col-span-5 flex flex-col justify-between gap-3.5 py-0.5 px-0.5">
          <div className="space-y-2.5">
            <div className="flex gap-1.5">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-6 w-4/5 rounded-xl" />
            <div className="space-y-1.5 pt-0.5">
              <Skeleton className="h-3 w-full rounded-md" />
              <Skeleton className="h-3 w-full rounded-md" />
              <Skeleton className="h-3 w-3/4 rounded-md" />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton key={idx} className="h-5 w-16 rounded-full" />
              ))}
            </div>
          </div>
          <div className="pt-3 border-t border-border flex items-center gap-2">
            <Skeleton className="h-8 w-24 rounded-full" />
            <Skeleton className="h-8 w-20 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-full ml-auto" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-2 w-7 rounded-full" />
          <Skeleton className="h-2 w-2 rounded-full" />
          <Skeleton className="h-2 w-2 rounded-full" />
        </div>
        <Skeleton className="h-9 w-36 rounded-full" />
      </div>
    </div>
  );
}

/**
 * Reusable Guestbook Message Items Skeleton (matches GuestbookFeed.tsx 1:1).
 */
export function GuestbookMessagesSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-2.5" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="p-3 sm:p-3.5 rounded-[16px] bg-card border border-border shadow-2xs space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Skeleton className="w-[30px] h-[30px] rounded-full shrink-0" />
              <Skeleton className="h-3.5 w-28 rounded-md" />
            </div>
            <Skeleton className="h-3 w-16 rounded-md" />
          </div>
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-full rounded-md" />
            <Skeleton className="h-3 w-3/4 rounded-md" />
          </div>
          <div className="flex justify-end">
            <Skeleton className="h-6 w-12 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Shared 3-Island Floating Studio Topbar Skeleton matching Navbar.tsx 1:1.
 */
function StudioTopbarSkeleton() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md py-2 sm:py-3">
      <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl">
        {/* Desktop 3-Column Capsule Topbar */}
        <div className="hidden lg:grid lg:grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="justify-self-start studio-floating-pill h-11 pl-1.5 pr-3.5 inline-flex items-center gap-2.5">
            <Skeleton className="w-8 h-8 rounded-full" />
            <Skeleton className="h-4 w-14 rounded-full" />
          </div>

          <div className="justify-self-center studio-floating-pill h-11 p-1 flex items-center gap-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton
                key={i}
                className={`h-8 w-[76px] rounded-full ${
                  i === 0 ? "opacity-90" : "opacity-55"
                }`}
              />
            ))}
          </div>

          <div className="justify-self-end studio-floating-pill h-11 px-2 flex items-center gap-1.5">
            <Skeleton className="h-6 w-14 rounded-full" />
            <Skeleton className="h-7 w-9 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
        </div>

        {/* Mobile Single Floating Capsule */}
        <div className="lg:hidden studio-floating-pill h-10 px-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 pl-0.5">
            <Skeleton className="w-6 h-6 rounded-full" />
            <Skeleton className="h-3.5 w-14 rounded-full" />
          </div>
          <div className="flex items-center gap-1">
            <Skeleton className="w-7 h-7 rounded-full" />
            <Skeleton className="w-7 h-7 rounded-full" />
            <Skeleton className="w-7 h-7 rounded-full" />
          </div>
        </div>
      </div>
    </header>
  );
}

/**
 * Route-aware Skeleton for public Web Portfolio pages (/, /about, /experience, /projects, /achievements, /contact).
 */
export function PortfolioPageSkeleton({ pathname = "/" }: { pathname?: string }) {
  const cleanPath = pathname.toLowerCase();

  return (
    <div
      className="min-h-screen bg-background text-foreground studio-page-ambient px-3.5 sm:px-6 pt-[64px] sm:pt-24 lg:pt-[104px] pb-8 sm:pb-16"
      aria-busy="true"
      aria-label="Loading portfolio page"
    >
      <StudioTopbarSkeleton />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* 1. ABOUT PAGE SKELETON */}
        {cleanPath.startsWith("/about") ? (
          <div className="space-y-5 sm:space-y-8">
            <SectionHeaderSkeleton />
            <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-3.5 sm:gap-5 items-stretch">
              <div className="flex flex-col gap-3">
                <div className="studio-bento-card p-3 sm:p-3.5 space-y-2.5 w-full">
                  <Skeleton className="w-full h-[228px] sm:h-auto sm:aspect-[4/5] rounded-[14px] sm:rounded-[20px]" />
                  <div className="space-y-1.5 px-1">
                    <Skeleton className="h-4 w-36 rounded-md" />
                    <Skeleton className="h-3 w-44 rounded-md" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 max-w-[330px] mx-auto lg:max-w-none w-full">
                  <Skeleton className="h-14 rounded-[18px]" />
                  <Skeleton className="h-14 rounded-[18px]" />
                  <Skeleton className="h-14 rounded-[18px]" />
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-2 max-w-[330px] mx-auto lg:max-w-none w-full">
                  <Skeleton className="h-10 rounded-full" />
                  <Skeleton className="w-10 h-10 rounded-full" />
                </div>
                <div className="studio-bento-card p-4 sm:p-5 space-y-3 flex-1">
                  <Skeleton className="h-3.5 w-32 rounded-md" />
                  <Skeleton className="h-2 w-full rounded-full" />
                  <Skeleton className="h-2 w-full rounded-full" />
                  <Skeleton className="h-2 w-full rounded-full" />
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="studio-bento-card p-4 sm:p-5 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="flex items-center justify-between pb-3 border-b border-border">
                    <Skeleton className="h-4 w-36 rounded-md" />
                    <Skeleton className="h-5 w-24 rounded-full" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {Array.from({ length: 4 }).map((_, idx) => (
                      <div key={idx} className="studio-subcard p-3.5 space-y-2">
                        <Skeleton className="h-4 w-20 rounded-full" />
                        <Skeleton className="h-3 w-full rounded-md" />
                        <Skeleton className="h-3 w-5/6 rounded-md" />
                        <Skeleton className="h-3 w-2/3 rounded-md" />
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-border flex flex-wrap gap-1.5">
                    {Array.from({ length: 7 }).map((_, idx) => (
                      <Skeleton key={idx} className="h-6 w-20 rounded-full" />
                    ))}
                  </div>
                </div>

                <div className="studio-bento-card p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-5 w-36 rounded-md" />
                    <Skeleton className="h-7 w-28 rounded-full" />
                  </div>
                  <div className="space-y-2.5">
                    {Array.from({ length: 2 }).map((_, idx) => (
                      <div key={idx} className="studio-subcard p-3.5 flex items-center gap-3">
                        <Skeleton className="w-11 h-11 rounded-[15px] shrink-0" />
                        <div className="flex-1 space-y-1.5">
                          <Skeleton className="h-3.5 w-44 rounded-md" />
                          <Skeleton className="h-3 w-3/4 rounded-md" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : cleanPath.startsWith("/experience") ? (
          /* 2. EXPERIENCE PAGE SKELETON */
          <div className="space-y-6">
            <SectionHeaderSkeleton />
            <SplitDeckSkeleton rows={4} heightClass="lg:h-[540px]" />
          </div>
        ) : cleanPath.startsWith("/projects") ? (
          /* 3. PROJECTS PAGE SKELETON */
          <div className="space-y-6">
            <SectionHeaderSkeleton />
            <div className="hidden md:block">
              <FeaturedSpotlightSkeleton />
            </div>
            <div className="p-1.5 rounded-[22px] sm:rounded-full bg-card border border-border flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-20 rounded-full" />
                ))}
              </div>
              <Skeleton className="h-7 w-32 rounded-full" />
            </div>
            <ProjectGridSkeleton count={6} />
          </div>
        ) : cleanPath.startsWith("/achievements") ? (
          /* 4. ACHIEVEMENTS PAGE SKELETON */
          <div className="space-y-5">
            <SectionHeaderSkeleton />
            <div className="flex items-center gap-2.5 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-32 rounded-[16px] shrink-0" />
              ))}
            </div>
            <div className="flex flex-col lg:flex-row gap-2.5">
              <Skeleton className="h-10 flex-1 rounded-full" />
              <Skeleton className="h-10 w-full lg:w-80 rounded-full" />
            </div>
            <SplitDeckSkeleton rows={5} heightClass="lg:h-[580px]" />
          </div>
        ) : cleanPath.startsWith("/contact") ? (
          /* 5. CONTACT PAGE SKELETON */
          <div className="space-y-4 sm:space-y-6">
            <SectionHeaderSkeleton />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
              <div className="lg:col-span-5 studio-bento-card p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3 lg:h-[540px]">
                <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-border">
                  <Skeleton className="h-4 w-32 rounded-md" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <div className="flex-1 grid grid-cols-2 lg:grid-cols-1 gap-2 sm:gap-2.5">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="studio-subcard p-2.5 sm:p-3.5 flex items-center gap-2 sm:gap-3">
                      <Skeleton className="w-7 h-7 sm:w-9 sm:h-9 rounded-[10px] sm:rounded-[13px] shrink-0" />
                      <div className="flex-1 space-y-1">
                        <Skeleton className="h-3 sm:h-3.5 w-16 sm:w-24 rounded-md" />
                        <Skeleton className="h-2.5 sm:h-3 w-24 sm:w-40 max-w-full rounded-md" />
                      </div>
                      <Skeleton className="hidden lg:block h-6 w-14 rounded-full shrink-0" />
                    </div>
                  ))}
                </div>
                <div className="pt-2.5 sm:pt-3 border-t border-border flex justify-between">
                  <Skeleton className="h-3 w-32 rounded-md" />
                  <Skeleton className="h-3 w-20 rounded-md" />
                </div>
              </div>

              <div className="lg:col-span-7 studio-bento-card flex flex-col justify-between overflow-hidden h-[420px] sm:h-[510px] lg:h-[540px]">
                <div className="px-4 sm:px-5 py-3.5 border-b border-border flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Skeleton className="w-8 h-8 rounded-[11px]" />
                    <div className="space-y-1">
                      <Skeleton className="h-3.5 w-32 rounded-md" />
                      <Skeleton className="h-2.5 w-44 rounded-md" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <div className="flex-1 p-3.5 sm:p-4 bg-secondary/55 overflow-hidden">
                  <GuestbookMessagesSkeleton count={3} />
                </div>
                <div className="p-3.5 border-t border-border space-y-2">
                  <div className="flex items-center gap-2.5">
                    <Skeleton className="w-9 h-9 rounded-full shrink-0" />
                    <Skeleton className="h-10 flex-1 rounded-full" />
                    <Skeleton className="h-10 w-20 rounded-full shrink-0" />
                  </div>
                  <Skeleton className="h-14 w-full rounded-xl" />
                </div>
              </div>
            </div>

            <div className="studio-bento-card p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-4">
                <Skeleton className="h-6 w-28 rounded-full" />
                <Skeleton className="h-7 w-48 rounded-xl" />
                <Skeleton className="h-3.5 w-full rounded-md" />
                <div className="space-y-2 pt-2">
                  <Skeleton className="h-11 w-full rounded-[15px]" />
                  <Skeleton className="h-11 w-full rounded-[15px]" />
                  <Skeleton className="h-11 w-full rounded-[15px]" />
                </div>
              </div>
              <div className="lg:col-span-7 space-y-3.5">
                <div className="flex gap-1.5">
                  <Skeleton className="h-7 w-24 rounded-full" />
                  <Skeleton className="h-7 w-24 rounded-full" />
                  <Skeleton className="h-7 w-24 rounded-full" />
                </div>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <Skeleton className="h-10 rounded-xl" />
                  <Skeleton className="h-10 rounded-xl" />
                </div>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <Skeleton className="h-10 rounded-xl" />
                  <Skeleton className="h-10 rounded-xl" />
                </div>
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-11 w-full rounded-full" />
              </div>
            </div>
          </div>
        ) : (
          /* 6. HOME PAGE SKELETON (Default "/") */
          <div className="space-y-6 sm:space-y-10">
            <div className="space-y-3 sm:space-y-4">
              {/* Top Status Strip */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-7 w-32 sm:w-36 rounded-full" />
                  <Skeleton className="hidden sm:block h-7 w-32 rounded-full" />
                </div>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <Skeleton className="h-7 w-7 sm:w-20 rounded-full" />
                  <Skeleton className="h-7 w-7 sm:w-20 rounded-full" />
                  <Skeleton className="h-7 w-14 sm:w-20 rounded-full" />
                </div>
              </div>

              {/* Symmetrical 12-Col Hero Bento Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
                <div className="lg:col-span-6 studio-bento-card p-4 sm:p-6 lg:p-7 flex flex-col justify-between gap-4 sm:gap-5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-7 w-40 rounded-full" />
                      <Skeleton className="w-10 h-10 rounded-2xl" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24 rounded-md" />
                      <Skeleton className="h-8 sm:h-9 w-11/12 rounded-xl" />
                      <Skeleton className="h-8 sm:h-9 w-3/4 rounded-xl" />
                    </div>
                    <div className="space-y-1.5">
                      <Skeleton className="h-3.5 w-full rounded-md" />
                      <Skeleton className="h-3.5 w-5/6 rounded-md" />
                    </div>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <Skeleton className="h-10 w-36 rounded-full" />
                      <Skeleton className="h-10 w-24 rounded-full" />
                      <Skeleton className="h-10 w-28 rounded-full" />
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-border space-y-2.5">
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-3.5 w-28 rounded-md" />
                      <Skeleton className="h-3.5 w-16 rounded-md" />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <Skeleton className="h-[78px] rounded-[18px]" />
                      <Skeleton className="h-[78px] rounded-[18px]" />
                      <Skeleton className="h-[78px] rounded-[18px]" />
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 studio-bento-card p-4 sm:p-6 flex flex-col justify-between gap-3.5">
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5">
                      <Skeleton className="w-9 h-9 rounded-full shrink-0" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-40 rounded-md" />
                        <Skeleton className="h-3 w-48 rounded-md" />
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Skeleton className="h-6 w-12 rounded-full" />
                      <Skeleton className="w-8 h-8 rounded-full" />
                      <Skeleton className="w-8 h-8 rounded-full" />
                    </div>
                  </div>

                  <Skeleton className="w-full flex-1 min-h-[158px] sm:min-h-[215px] rounded-[14px] sm:rounded-[18px]" />

                  <div className="studio-subcard p-3 sm:p-3.5 space-y-2">
                    <div className="flex gap-1">
                      <Skeleton className="h-4 w-14 rounded-full" />
                      <Skeleton className="h-4 w-16 rounded-full" />
                      <Skeleton className="h-4 w-12 rounded-full" />
                    </div>
                    <Skeleton className="h-4 w-3/4 rounded-md" />
                    <Skeleton className="h-3 w-full rounded-md" />
                    <div className="pt-1 flex items-center justify-between">
                      <Skeleton className="h-3 w-28 rounded-md" />
                      <Skeleton className="h-7 w-24 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Route-level Skeleton matching the Symmetrical 2-Column Executive Studio Bio Link Hub (/bio and bio.* subdomain).
 */
export function BioPageSkeleton() {
  return (
    <div
      className="min-h-screen bg-background text-foreground studio-page-ambient transition-colors duration-300"
      aria-busy="true"
      aria-label="Loading bio hub"
    >
      {/* Floating Studio Topbar Skeleton */}
      <div className="fixed top-0 left-0 right-0 z-40 px-3.5 sm:px-4 pt-2.5 sm:pt-3.5">
        <div className="max-w-[560px] lg:max-w-6xl mx-auto h-10 sm:h-12 studio-floating-pill px-2.5 sm:px-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-16 sm:w-20 rounded-full" />
            <Skeleton className="hidden sm:block h-5 w-28 rounded-full" />
          </div>
          <div className="flex items-center gap-1 sm:gap-1.5">
            <Skeleton className="h-7 w-14 rounded-full" />
            <Skeleton className="h-7 w-14 sm:w-16 rounded-full" />
            <Skeleton className="hidden sm:block w-8 h-8 rounded-full" />
            <Skeleton className="w-7 h-7 sm:w-8 sm:h-8 rounded-full" />
            <Skeleton className="w-7 h-7 sm:w-8 sm:h-8 rounded-full" />
          </div>
        </div>
      </div>

      {/* Symmetrical 2-Col Main Hub Skeleton */}
      <div className="w-full max-w-[560px] lg:max-w-6xl mx-auto px-3.5 sm:px-4 pt-[60px] pb-6 sm:pt-24 sm:pb-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
          {/* Left: Digital ID Card Skeleton */}
          <div className="lg:col-span-5 studio-bento-card p-3.5 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4 min-h-[364px] sm:min-h-[500px]">
            <div className="space-y-2">
              <Skeleton className="h-1.5 w-12 mx-auto rounded-full" />
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-5 w-28 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
            </div>

            <div className="space-y-2.5 sm:space-y-3">
              <div className="flex items-center gap-2.5 sm:gap-3.5">
                <Skeleton className="w-[68px] h-[84px] sm:w-[96px] sm:h-[116px] rounded-xl sm:rounded-2xl shrink-0" />
                <div className="flex-1 min-w-0 space-y-1.5 sm:space-y-2">
                  <div className="flex justify-between">
                    <Skeleton className="h-3 w-20 rounded-md" />
                    <Skeleton className="h-4 w-16 rounded-md" />
                  </div>
                  <Skeleton className="h-5 w-40 max-w-full rounded-lg" />
                  <Skeleton className="h-6 w-full rounded-lg" />
                  <Skeleton className="h-3 w-28 rounded-md" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Skeleton className="h-11 sm:h-12 rounded-xl" />
                <Skeleton className="h-11 sm:h-12 rounded-xl" />
                <Skeleton className="h-11 sm:h-12 rounded-xl" />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Skeleton className="h-8 sm:h-9 w-full rounded-full" />
                <div className="grid grid-cols-2 gap-2">
                  <Skeleton className="h-7 sm:h-8 rounded-full" />
                  <Skeleton className="h-7 sm:h-8 rounded-full" />
                </div>
              </div>
            </div>

            <div className="studio-subcard p-2 sm:p-3 flex items-center gap-2.5 sm:gap-3">
              <Skeleton className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 sm:h-4 w-24 rounded-full" />
                <Skeleton className="h-3 w-full rounded-md" />
              </div>
            </div>
          </div>

          {/* Right: Symmetrical Enclosed Official Bio Links Bento Card Skeleton */}
          <div className="lg:col-span-7 studio-bento-card p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Skeleton className="w-6 h-6 sm:w-7 sm:h-7 rounded-[9px] sm:rounded-[10px]" />
                <Skeleton className="h-4 w-32 rounded-md" />
              </div>
              <Skeleton className="h-5 w-20 sm:w-24 rounded-full" />
            </div>

            {/* Featured Portfolio Browser Subcard */}
            <div className="studio-subcard overflow-hidden">
              <div className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 border-b border-border flex items-center justify-between">
                <div className="flex gap-1">
                  <Skeleton className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full" />
                  <Skeleton className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full" />
                  <Skeleton className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full" />
                </div>
                <Skeleton className="h-4 w-28 sm:w-32 rounded-full" />
                <Skeleton className="h-4 w-14 sm:w-16 rounded-full" />
              </div>
              <div className="p-3 sm:p-4 flex items-center gap-2.5 sm:gap-3.5">
                <Skeleton className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-36 rounded-md" />
                  <Skeleton className="h-3 w-full rounded-md" />
                </div>
                <Skeleton className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl shrink-0" />
              </div>
            </div>

            {/* Compact 2x2 + 1 Bio Link Subcards (Mobile & Desktop) */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="studio-subcard p-2.5 sm:p-3.5 space-y-2"
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Skeleton className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl shrink-0" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-3 sm:h-3.5 w-16 sm:w-24 rounded-md" />
                      <Skeleton className="h-2.5 sm:h-3 w-14 sm:w-20 rounded-md" />
                    </div>
                    <Skeleton className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl shrink-0" />
                  </div>
                  <Skeleton className="h-2.5 sm:h-3 w-4/5 rounded-md" />
                </div>
              ))}
              <div className="col-span-2 studio-subcard p-2.5 sm:p-3.5 flex items-center gap-2.5 sm:gap-3">
                <Skeleton className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-24 sm:w-28 rounded-md" />
                  <Skeleton className="h-3 w-44 sm:w-48 max-w-full rounded-md" />
                </div>
                <Skeleton className="h-7 sm:h-8 w-14 sm:w-16 rounded-lg sm:rounded-xl shrink-0" />
              </div>
            </div>
          </div>
        </div>

        {/* Featured Highlights Bento Strip Skeleton */}
        <div className="mt-3.5 sm:mt-5 studio-bento-card p-3.5 sm:p-5 space-y-2.5 sm:space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="w-7 h-7 rounded-xl" />
              <div className="space-y-1">
                <Skeleton className="h-3.5 w-32 rounded-md" />
                <Skeleton className="h-2.5 w-44 rounded-md" />
              </div>
            </div>
            <div className="flex gap-1.5">
              <Skeleton className="w-7 h-7 rounded-full" />
              <Skeleton className="w-7 h-7 rounded-full" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="hidden md:block h-24 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Route-level Skeleton for Admin Login screen (/${ADMIN_PATH}).
 */
export function AdminLoginSkeleton() {
  return (
    <div
      className="min-h-screen bg-[#f4f5f7] text-[#141417] flex items-center justify-center p-4"
      aria-busy="true"
      aria-label="Loading admin login"
    >
      <div className="w-full max-w-[920px] bg-white rounded-[28px] border border-[#ebecef] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 shadow-sm">
        <div className="hidden lg:flex lg:col-span-5 rounded-[22px] bg-[#18181b] p-6 flex-col justify-between min-h-[420px]">
          <Skeleton className="h-7 w-32 rounded-full opacity-25" />
          <div className="space-y-3">
            <Skeleton className="h-7 w-4/5 rounded-xl opacity-25" />
            <Skeleton className="h-4 w-full rounded-md opacity-20" />
            <Skeleton className="h-4 w-2/3 rounded-md opacity-20" />
          </div>
          <Skeleton className="h-16 w-full rounded-2xl opacity-20" />
        </div>
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5 py-4 px-2 sm:px-4">
          <div className="space-y-2">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-7 w-52 rounded-xl" />
            <Skeleton className="h-3.5 w-64 max-w-full rounded-md" />
          </div>
          <div className="space-y-3.5">
            <Skeleton className="h-11 w-full rounded-2xl" />
            <Skeleton className="h-11 w-full rounded-2xl" />
            <Skeleton className="h-11 w-full rounded-full" />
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
          <Skeleton className="w-8 h-8 rounded-full" />
          <Skeleton className="h-4 w-20 rounded-full" />
        </div>

        <div className="hidden lg:flex items-center gap-1.5 bg-white border border-[#ebecef] rounded-full p-1.5 shadow-2xs">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton
              key={i}
              className={`h-9 w-20 rounded-full ${
                i === 0 ? "opacity-95" : "opacity-55"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white border border-[#ebecef] rounded-full p-1.5 shadow-2xs">
            <Skeleton className="w-8 h-8 rounded-full" />
            <Skeleton className="w-8 h-8 rounded-full" />
            <Skeleton className="w-8 h-8 rounded-full" />
          </div>
          <div className="flex items-center gap-2 bg-white border border-[#ebecef] rounded-full p-1.5 pr-3 shadow-2xs">
            <Skeleton className="w-8 h-8 rounded-full" />
            <Skeleton className="hidden sm:block h-4 w-20 rounded-full" />
          </div>
        </div>
      </header>

      {/* Body: Left Floating Capsule Dock + Bento Workspace */}
      <div className="flex-1 flex min-w-0">
        <aside className="hidden lg:flex w-[84px] shrink-0 pl-5 pb-5 flex-col justify-between items-start gap-3">
          <div className="bg-white border border-[#ebecef] rounded-full p-1.5 space-y-1.5 shadow-2xs">
            <Skeleton className="w-9 h-9 rounded-full" />
            <Skeleton className="w-9 h-9 rounded-full" />
          </div>
          <div className="bg-white border border-[#ebecef] rounded-[30px] p-2 space-y-2 shadow-2xs">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton
                key={i}
                className={`w-10 h-10 rounded-full ${
                  i === 0 ? "opacity-95" : "opacity-55"
                }`}
              />
            ))}
          </div>
          <div className="bg-white border border-[#ebecef] rounded-full p-1.5 space-y-1.5 shadow-2xs">
            <Skeleton className="w-9 h-9 rounded-full" />
            <Skeleton className="w-9 h-9 rounded-full" />
          </div>
        </aside>

        <main className="flex-1 px-3.5 sm:px-6 pb-8 space-y-4 sm:space-y-5 max-w-[1540px] mx-auto w-full min-w-0">
          {/* Mobile / Tablet Hub Pill Bar Skeleton */}
          <div className="lg:hidden flex items-center gap-1.5 bg-white border border-[#ebecef] rounded-full p-1.5 shadow-2xs overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton
                key={i}
                className={`h-8 w-20 shrink-0 rounded-full ${
                  i === 0 ? "opacity-95" : "opacity-55"
                }`}
              />
            ))}
          </div>

          {/* Editorial Greeting Row */}
          <div className="flex items-end justify-between gap-4 pt-1">
            <div className="space-y-2 min-w-0">
              <Skeleton className="h-7 sm:h-8 w-48 sm:w-72 rounded-xl" />
              <Skeleton className="h-4 w-64 sm:w-96 max-w-full rounded-lg" />
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <Skeleton className="h-10 w-28 rounded-full" />
              <Skeleton className="h-10 w-28 rounded-full" />
            </div>
          </div>

          {/* 3-Col Finexy Hero Bento Row */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-4 bg-white rounded-[26px] border border-[#ebecef] p-6 space-y-4">
              <Skeleton className="h-4 w-32 rounded-md" />
              <Skeleton className="h-10 w-40 rounded-xl" />
              <div className="grid grid-cols-2 gap-2.5">
                <Skeleton className="h-11 rounded-full" />
                <Skeleton className="h-11 rounded-full" />
              </div>
              <Skeleton className="h-28 w-full rounded-[20px]" />
            </div>

            <div className="xl:col-span-4 bg-white rounded-[26px] border border-[#ebecef] p-3.5 grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-[154px] rounded-[22px]" />
              ))}
            </div>

            <div className="xl:col-span-4 bg-white rounded-[26px] border border-[#ebecef] p-6 space-y-4">
              <Skeleton className="h-5 w-40 rounded-md" />
              <Skeleton className="h-52 w-full rounded-[20px]" />
            </div>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-4 space-y-5">
              <div className="bg-white rounded-[26px] border border-[#ebecef] p-6 space-y-3">
                <Skeleton className="h-5 w-44 rounded-md" />
                <Skeleton className="h-4 w-full rounded-full" />
              </div>
              <div className="bg-white rounded-[26px] border border-[#ebecef] p-6 space-y-3">
                <Skeleton className="h-5 w-36 rounded-md" />
                <div className="grid grid-cols-2 gap-3">
                  <Skeleton className="h-36 rounded-[22px]" />
                  <Skeleton className="h-36 rounded-[22px]" />
                </div>
              </div>
            </div>
            <div className="xl:col-span-8 bg-white rounded-[26px] border border-[#ebecef] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-44 rounded-md" />
                <Skeleton className="h-9 w-48 rounded-full" />
              </div>
              {Array.from({ length: 5 }).map((_, j) => (
                <Skeleton key={j} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

/**
 * Reusable Skeleton for Web Portfolio 2-Column Symmetrical Split-View sections (Experience, Achievements).
 */
export function SplitDeckSkeleton({
  rows = 5,
  heightClass = "lg:h-[540px]",
}: {
  rows?: number;
  heightClass?: string;
}) {
  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-5 max-w-6xl mx-auto items-stretch"
      aria-busy="true"
    >
      {/* Left Enclosed Bento Directory Card */}
      <div
        className={`lg:col-span-5 studio-bento-card p-4 sm:p-5 flex flex-col justify-between gap-3 ${heightClass}`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-border shrink-0">
          <div className="flex items-center gap-2">
            <Skeleton className="w-7 h-7 rounded-[10px]" />
            <Skeleton className="h-4 w-32 rounded-md" />
          </div>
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
              <Skeleton className="w-11 h-11 rounded-[13px] shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3 w-20 rounded-md" />
                <Skeleton className="h-3.5 w-3/4 rounded-md" />
                <Skeleton className="h-3 w-1/2 rounded-md" />
              </div>
              <Skeleton className="w-4 h-4 rounded-md shrink-0" />
            </div>
          ))}
        </div>

        <div className="hidden lg:flex items-center justify-between pt-3 border-t border-border shrink-0">
          <Skeleton className="h-3 w-40 rounded-md" />
          <Skeleton className="h-3 w-12 rounded-md" />
        </div>
      </div>

      {/* Right Identical-Height Bento Inspector Card */}
      <div
        className={`hidden lg:flex lg:col-span-7 studio-bento-card p-5 sm:p-6 flex-col justify-between gap-4 ${heightClass}`}
      >
        <div className="flex items-start justify-between gap-3.5 pb-3.5 border-b border-border shrink-0">
          <div className="flex-1 space-y-2">
            <div className="flex gap-1.5">
              <Skeleton className="h-5 w-28 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-5 w-3/4 rounded-lg" />
            <Skeleton className="h-3.5 w-1/2 rounded-md" />
          </div>
          <Skeleton className="w-11 h-11 rounded-[14px] shrink-0" />
        </div>

        <div className="flex-1 space-y-2.5 overflow-hidden py-1">
          <Skeleton className="h-3 w-40 rounded-md" />
          <div className="studio-subcard p-3.5 space-y-2">
            <Skeleton className="h-3 w-full rounded-md" />
            <Skeleton className="h-3 w-5/6 rounded-md" />
          </div>
          <div className="studio-subcard p-3.5 space-y-2">
            <Skeleton className="h-3 w-11/12 rounded-md" />
            <Skeleton className="h-3 w-3/4 rounded-md" />
          </div>
          <div className="studio-subcard p-3.5 space-y-2">
            <Skeleton className="h-3 w-full rounded-md" />
            <Skeleton className="h-3 w-2/3 rounded-md" />
          </div>
        </div>

        <div className="pt-3 border-t border-border flex flex-wrap gap-1.5 shrink-0">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/**
 * Reusable Skeleton for LazyViewportSection placeholders on the Home page (matches every section 1:1).
 */
export function SectionBlockSkeleton({
  variant = "cards",
}: {
  variant?: "cards" | "skills" | "projects" | "achievements" | "social" | "terminal";
}) {
  return (
    <section className="py-5 sm:py-12 bg-background" aria-busy="true">
      <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl">
        <SectionHeaderSkeleton />

        {variant === "skills" && (
          <div className="space-y-4 sm:space-y-6">
            <div className="space-y-2.5 sm:space-y-3">
              <div className="p-1.5 sm:p-2 rounded-full bg-card border border-border flex items-center justify-between gap-2 sm:gap-3">
                <div className="flex items-center gap-1.5 overflow-hidden">
                  <Skeleton className="h-7 sm:h-8 w-24 sm:w-28 rounded-full shrink-0" />
                  <Skeleton className="h-7 sm:h-8 w-20 sm:w-24 rounded-full shrink-0" />
                  <Skeleton className="h-7 sm:h-8 w-20 sm:w-24 rounded-full shrink-0" />
                </div>
                <Skeleton className="h-7 sm:h-8 w-16 sm:w-36 rounded-full shrink-0" />
              </div>
              <div className="flex items-center gap-1.5 overflow-hidden">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-7 w-16 sm:w-20 rounded-full shrink-0" />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className={`studio-bento-card p-2.5 sm:p-4 flex flex-col justify-between gap-2.5 sm:gap-3 ${
                    i >= 4 ? "hidden sm:flex" : ""
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 sm:gap-2.5">
                      <Skeleton className="w-8 h-8 sm:w-10 sm:h-10 rounded-[11px] sm:rounded-[14px] shrink-0" />
                      <div className="flex-1 space-y-1">
                        <div className="flex justify-between gap-1">
                          <Skeleton className="h-3 sm:h-3.5 w-16 sm:w-20 rounded-md" />
                          <Skeleton className="hidden sm:block h-4 w-12 rounded-full" />
                        </div>
                        <Skeleton className="h-2.5 sm:h-3 w-14 sm:w-24 rounded-md" />
                      </div>
                    </div>
                    <Skeleton className="h-2.5 sm:h-3 w-full rounded-md" />
                  </div>
                  <Skeleton className="h-1.5 sm:h-2 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>
        )}

        {variant === "projects" && <FeaturedSpotlightSkeleton />}

        {(variant === "cards" || variant === "achievements") && (
          <div className="space-y-5">
            {variant === "achievements" && (
              <div className="flex flex-wrap items-center gap-2.5">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-10 w-32 rounded-[16px]" />
                ))}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className={`studio-bento-card p-3.5 flex flex-col gap-3.5 ${
                    i > 0 ? "hidden sm:flex" : ""
                  }`}
                >
                  <Skeleton className="h-40 sm:h-44 w-full rounded-[18px]" />
                  <div className="px-1 space-y-2">
                    <Skeleton className="h-4 w-4/5 rounded-md" />
                    <Skeleton className="h-3 w-1/2 rounded-md" />
                    <div className="pt-3 border-t border-border flex items-center justify-between">
                      <Skeleton className="h-3 w-20 rounded-md" />
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {variant === "social" && (
          <div className="space-y-4 sm:space-y-6">
            <div className="flex justify-center">
              <div className="p-1 sm:p-1.5 rounded-full bg-card border border-border inline-flex gap-1 sm:gap-1.5">
                <Skeleton className="h-7 sm:h-8 w-28 sm:w-32 rounded-full" />
                <Skeleton className="h-7 sm:h-8 w-28 sm:w-32 rounded-full" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className={`studio-bento-card p-2.5 sm:p-3 flex flex-col gap-2 sm:gap-2.5 h-[390px] sm:h-[440px] ${
                    i > 0 ? "hidden sm:flex" : ""
                  }`}
                >
                  <div className="px-3.5 py-2.5 rounded-[16px] bg-secondary border border-border flex items-center gap-2.5">
                    <Skeleton className="w-6 h-6 rounded-full shrink-0" />
                    <Skeleton className="h-3.5 w-28 rounded-md" />
                  </div>
                  <Skeleton className="flex-1 w-full rounded-[18px]" />
                </div>
              ))}
            </div>
          </div>
        )}

        {variant === "terminal" && (
          <div className="studio-bento-card p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border gap-3">
              <div className="flex items-center gap-2">
                <Skeleton className="h-7 w-32 rounded-full" />
                <div className="hidden sm:flex gap-1">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-2.5 w-5 rounded-full" />
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-8 w-20 rounded-full" />
                <Skeleton className="w-8 h-8 rounded-full" />
                <Skeleton className="w-8 h-8 rounded-full" />
              </div>
            </div>
            <div className="rounded-[22px] bg-[#141417] p-3.5 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
              <div className="lg:col-span-7 space-y-3">
                <Skeleton className="h-[248px] w-full rounded-[18px] opacity-20" />
                <Skeleton className="h-9 w-full rounded-full opacity-20" />
              </div>
              <div className="lg:col-span-5 flex flex-col justify-between gap-3">
                <Skeleton className="h-[205px] lg:h-[248px] w-full rounded-[18px] opacity-20" />
                <Skeleton className="h-9 w-full rounded-full opacity-20" />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Reusable Skeleton for Admin data lists & tables (renders mobile Bento cards < md, Studio table >= md).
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
                  className={`h-4 rounded-lg ${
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
      {/* Mobile Bento Card List Skeleton */}
      <div className="md:hidden space-y-2.5">
        {Array.from({ length: mobileCount }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-[18px] border border-[#ebecef] p-3.5 space-y-2.5 shadow-2xs"
          >
            <div className="flex items-start gap-3">
              <Skeleton className="w-11 h-11 rounded-[14px] shrink-0" />
              <div className="flex-1 min-w-0 space-y-2">
                <Skeleton className="h-4 w-3/4 rounded-md" />
                <Skeleton className="h-3.5 w-1/2 rounded-md" />
                <Skeleton className="h-3 w-2/3 rounded-md" />
              </div>
              <Skeleton className="w-8 h-8 rounded-full shrink-0" />
            </div>
            <div className="pt-2.5 border-t border-[#ebecef] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-14 rounded-full" />
              </div>
              <div className="flex items-center gap-1.5">
                <Skeleton className="w-8 h-8 rounded-full" />
                <Skeleton className="w-8 h-8 rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Studio Table Skeleton */}
      <div className="table-wrap hidden md:block">
        <table className="data-table">
          <thead>
            <tr>
              {Array.from({ length: columns }).map((_, c) => (
                <th key={c}>
                  <Skeleton className="h-3.5 w-16 rounded-md" />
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
                      className={`rounded-lg ${
                        c === 0
                          ? "h-10 w-10 rounded-[12px]"
                          : c === columns - 1
                            ? "h-7 w-16 rounded-full"
                            : "h-4 w-full max-w-[160px]"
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
 * Reusable Skeleton for Admin card-based management views (Guestbook, Social Feed, CV, Maintenance, Finance, Performance).
 */
export function AdminCardsGridSkeleton({
  count = 4,
  columns = "grid-cols-1 md:grid-cols-2",
}: {
  count?: number;
  columns?: string;
}) {
  return (
    <div className={`grid ${columns} gap-3.5 sm:gap-4`} aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`bg-white rounded-[24px] border border-[#ebecef] p-4 sm:p-5 space-y-3.5 shadow-2xs ${
            i >= 3 ? "hidden sm:block" : ""
          }`}
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <Skeleton className="w-10 h-10 rounded-[14px] shrink-0" />
              <div className="space-y-1.5 min-w-0">
                <Skeleton className="h-4 w-28 sm:w-36 rounded-md" />
                <Skeleton className="h-3 w-20 rounded-md" />
              </div>
            </div>
            <Skeleton className="h-6 w-16 rounded-full shrink-0" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-full rounded-md" />
            <Skeleton className="h-3.5 w-4/5 rounded-md" />
          </div>
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#ebecef]">
            <Skeleton className="h-8 w-24 rounded-full" />
            <div className="flex items-center gap-1.5">
              <Skeleton className="w-8 h-8 rounded-full" />
              <Skeleton className="w-8 h-8 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
