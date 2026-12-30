import { useEffect, useState } from "react";

/**
 * In-memory cache mapping `${url}::${maxDim}` -> lightweight downsampled `blob:` URL (or original URL fallback).
 * Prevents 20-40 MB uncompressed multi-megapixel Award scans from choking mobile GPU memory during animations.
 */
const thumbnailUrlCache = new Map<string, string>();
const inflightMap = new Map<string, Promise<string>>();

// Limit concurrent off-thread decodes so mobile CPUs never spike
let activeJobs = 0;
const MAX_CONCURRENT_JOBS = 2;
const waitQueue: Array<() => void> = [];

function acquireSlot(): Promise<void> {
  if (activeJobs < MAX_CONCURRENT_JOBS) {
    activeJobs += 1;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    waitQueue.push(() => {
      activeJobs += 1;
      resolve();
    });
  });
}

function releaseSlot() {
  activeJobs = Math.max(0, activeJobs - 1);
  const next = waitQueue.shift();
  if (next) next();
}

async function generateDownsampledUrl(src: string, maxDim: number): Promise<string> {
  if (
    typeof window === "undefined" ||
    typeof document === "undefined" ||
    typeof createImageBitmap !== "function" ||
    src.startsWith("data:") ||
    src.startsWith("blob:") ||
    src.endsWith(".svg")
  ) {
    return src;
  }

  const cacheKey = `${src}::${maxDim}`;
  const hit = thumbnailUrlCache.get(cacheKey);
  if (hit) return hit;

  const existing = inflightMap.get(cacheKey);
  if (existing) return existing;

  const job = (async () => {
    await acquireSlot();
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 5000);
      const res = await fetch(src, { mode: "cors", signal: controller.signal });
      window.clearTimeout(timeout);

      if (!res.ok) {
        thumbnailUrlCache.set(cacheKey, src);
        return src;
      }

      const blob = await res.blob();
      // Skip downsampling if file is already lightweight (< 95 KB)
      if (blob.size < 95 * 1024) {
        const directUrl = URL.createObjectURL(blob);
        thumbnailUrlCache.set(cacheKey, directUrl);
        return directUrl;
      }

      const probe = await createImageBitmap(blob);
      const { width, height } = probe;

      if (width <= maxDim && height <= maxDim) {
        probe.close();
        const directUrl = URL.createObjectURL(blob);
        thumbnailUrlCache.set(cacheKey, directUrl);
        return directUrl;
      }

      const scale = Math.min(maxDim / width, maxDim / height);
      const targetW = Math.max(1, Math.round(width * scale));
      const targetH = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) {
        probe.close();
        thumbnailUrlCache.set(cacheKey, src);
        return src;
      }

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(probe, 0, 0, targetW, targetH);
      probe.close();

      const outBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.82)
      );
      canvas.width = 0;
      canvas.height = 0;

      if (!outBlob) {
        thumbnailUrlCache.set(cacheKey, src);
        return src;
      }

      const objUrl = URL.createObjectURL(outBlob);
      thumbnailUrlCache.set(cacheKey, objUrl);
      return objUrl;
    } catch {
      // CORS-opaque or network fallback: safely use original URL
      thumbnailUrlCache.set(cacheKey, src);
      return src;
    } finally {
      releaseSlot();
      inflightMap.delete(cacheKey);
    }
  })();

  inflightMap.set(cacheKey, job);
  return job;
}

/**
 * React hook returning a GPU-lightweight downsampled image URL (cached in memory),
 * falling back gracefully to `src` immediately or if cross-origin prevents canvas access.
 */
export function useOptimizedImageUrl(src?: string, maxDim = 640): string | undefined {
  const cacheKey = src ? `${src}::${maxDim}` : "";
  const [resolved, setResolved] = useState<string | undefined>(() =>
    src ? thumbnailUrlCache.get(cacheKey) || src : undefined
  );

  useEffect(() => {
    if (!src) {
      setResolved(undefined);
      return;
    }
    const cached = thumbnailUrlCache.get(cacheKey);
    if (cached) {
      setResolved(cached);
      return;
    }
    setResolved(src);
    let active = true;
    generateDownsampledUrl(src, maxDim).then((url) => {
      if (active) setResolved(url);
    });
    return () => {
      active = false;
    };
  }, [src, maxDim, cacheKey]);

  return resolved;
}

/**
 * Background pre-warmer for an array of image URLs so tapping Award cards opens already-downsampled bitmaps.
 */
export function prewarmOptimizedImages(urls: Array<string | undefined>, maxDim = 640): void {
  if (typeof window === "undefined") return;
  for (const u of urls) {
    if (u && !thumbnailUrlCache.has(`${u}::${maxDim}`)) {
      void generateDownsampledUrl(u, maxDim);
    }
  }
}
