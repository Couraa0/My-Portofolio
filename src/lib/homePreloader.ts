import {
  getAchievements,
  getCVSettings,
  getProjects,
  getSocialPosts,
  type Achievement,
  type Project,
} from "@/lib/supabase";

let homePreloadedFlag = false;
let activePreloadPromise: Promise<void> | null = null;

export function isHomeContentPreloaded(): boolean {
  return homePreloadedFlag;
}

function preloadImageSafe(src?: string, timeoutMs = 1400): Promise<void> {
  if (!src || typeof window === "undefined" || typeof Image === "undefined") {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };
    const timer = window.setTimeout(finish, timeoutMs);
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      window.clearTimeout(timer);
      finish();
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      finish();
    };
    img.src = src;
  });
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), timeoutMs);
    promise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch(() => {
        clearTimeout(timer);
        resolve(null);
      });
  });
}

function scheduleIdleChunkWarmup() {
  const loadChunks = () => {
    void Promise.allSettled([
      import("@/components/sections/Skills"),
      import("@/components/sections/FeaturedProjects"),
      import("@/components/sections/HomeAchievements"),
      import("@/components/sections/SocialFeed"),
      import("@/components/widgets/DecryptionGame"),
    ]);
  };

  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(
      loadChunks,
      { timeout: 1800 }
    );
  } else {
    setTimeout(loadChunks, 1350);
  }
}

/**
 * Staggered, zero-jank Home preloader:
 * - Immediately starts async network I/O (off the main JS thread) so the CSS calligraphy
 *   draws at locked 60/120fps without competing with heavy JS module parsing or iframe mounts.
 * - Pre-decodes Hero imagery asynchronously (`img.decoding = "async"`).
 * - Warms below-the-fold lazy JS chunks during browser idle time after the primary stroke finishes.
 */
export function preloadHomeContent(): Promise<void> {
  if (homePreloadedFlag) {
    return Promise.resolve();
  }

  if (activePreloadPromise) {
    return activePreloadPromise;
  }

  activePreloadPromise = (async () => {
    // 1. Async network I/O + off-thread Hero image decoding (0% main-thread frame contention)
    const staticImagesPromise = Promise.allSettled([
      preloadImageSafe("/Coura - Halo.webp", 1200),
      preloadImageSafe("/letter-r.png", 900),
    ]);

    const datasetsPromise = withTimeout(
      Promise.all([
        getProjects().catch(() => [] as Project[]),
        getAchievements().catch(() => [] as Achievement[]),
        getSocialPosts().catch(() => []),
        getCVSettings().catch(() => []),
      ]),
      2800
    );

    // 2. Defer lazy JS bundle compilation to idle time after primary calligraphy draw
    scheduleIdleChunkWarmup();

    const [, dataResult] = await Promise.all([staticImagesPromise, datasetsPromise]);

    // 3. Preload the first visible HeroBanner showcase image off-thread
    if (dataResult) {
      const [projects, achievements] = dataResult;
      const firstFeaturedImg = projects.find((p) => p.featured && p.image_url)?.image_url;
      const firstAwardImg = achievements.find((a) => a.images && a.images.length > 0)?.images?.[0];
      await Promise.allSettled([
        preloadImageSafe(firstFeaturedImg || firstAwardImg, 1100),
      ]);
    }

    homePreloadedFlag = true;
  })().finally(() => {
    activePreloadPromise = null;
  });

  return activePreloadPromise;
}
