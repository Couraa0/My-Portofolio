import {
  getAchievements,
  getCVSettings,
  getProjects,
  getSocialPosts,
  type Achievement,
  type Project,
} from "@/lib/supabase";

export type PreloadStageKey = "workspace" | "modules" | "datasets" | "ready";

export interface HomePreloadProgress {
  percent: number;
  stage: PreloadStageKey;
}

let homePreloadedFlag = false;
let activePreloadPromise: Promise<void> | null = null;

export function isHomeContentPreloaded(): boolean {
  return homePreloadedFlag;
}

function preloadImageSafe(src?: string, timeoutMs = 1500): Promise<void> {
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

/**
 * Preloads all Home page lazy module chunks, Supabase datasets, and hero imagery
 * while reporting real stage progress to the Welcome Screen.
 */
export function preloadHomeContent(
  onProgress?: (progress: HomePreloadProgress) => void
): Promise<void> {
  if (homePreloadedFlag) {
    onProgress?.({ percent: 100, stage: "ready" });
    return Promise.resolve();
  }

  if (activePreloadPromise) {
    return activePreloadPromise;
  }

  activePreloadPromise = (async () => {
    onProgress?.({ percent: 18, stage: "workspace" });

    // 1. Preload hero mascot & brand icon in parallel with lazy Home section JS chunks
    const staticImagesPromise = Promise.allSettled([
      preloadImageSafe("/Coura - Halo.webp", 1200),
      preloadImageSafe("/letter-r.png", 900),
    ]);

    onProgress?.({ percent: 38, stage: "modules" });

    const chunksPromise = Promise.allSettled([
      import("@/components/sections/Skills"),
      import("@/components/sections/FeaturedProjects"),
      import("@/components/sections/HomeAchievements"),
      import("@/components/sections/SocialFeed"),
      import("@/components/widgets/DecryptionGame"),
    ]);

    // 2. Fetch & warm the shared 30s cache for all Home Supabase datasets
    const datasetsPromise = withTimeout(
      Promise.all([
        getProjects().catch(() => [] as Project[]),
        getAchievements().catch(() => [] as Achievement[]),
        getSocialPosts().catch(() => []),
        getCVSettings().catch(() => []),
      ]),
      3000
    );

    await Promise.all([staticImagesPromise, chunksPromise]);
    onProgress?.({ percent: 72, stage: "datasets" });

    const dataResult = await datasetsPromise;
    onProgress?.({ percent: 90, stage: "datasets" });

    // 3. Preload the first visible HeroBanner showcase image so the hero card renders decoded
    if (dataResult) {
      const [projects, achievements] = dataResult;
      const firstFeaturedImg = projects.find((p) => p.featured && p.image_url)?.image_url;
      const firstAwardImg = achievements.find((a) => a.images && a.images.length > 0)?.images?.[0];
      await Promise.allSettled([
        preloadImageSafe(firstFeaturedImg, 1200),
        preloadImageSafe(firstAwardImg, 1000),
      ]);
    }

    homePreloadedFlag = true;
    onProgress?.({ percent: 100, stage: "ready" });

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("homeContentPreloaded"));
    }
  })().finally(() => {
    activePreloadPromise = null;
  });

  return activePreloadPromise;
}
