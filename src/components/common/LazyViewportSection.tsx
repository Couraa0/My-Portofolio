import React, { useState, useEffect, useRef } from "react";
import { isHomeContentPreloaded } from "@/lib/homePreloader";

interface LazyViewportSectionProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
  rootMargin?: string;
  eager?: boolean;
}

export default function LazyViewportSection({
  children,
  fallback,
  rootMargin = "200px",
  eager = false,
}: LazyViewportSectionProps) {
  const [hasEntered, setHasEntered] = useState<boolean>(
    () => eager || isHomeContentPreloaded()
  );
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (eager || isHomeContentPreloaded()) {
      setHasEntered(true);
      return;
    }

    const onPreloaded = () => setHasEntered(true);
    window.addEventListener("homeContentPreloaded", onPreloaded);
    return () => window.removeEventListener("homeContentPreloaded", onPreloaded);
  }, [eager]);

  useEffect(() => {
    if (hasEntered) return;
    const el = ref.current;
    if (!el) return;

    if (!("IntersectionObserver" in window)) {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasEntered, rootMargin]);

  return <div ref={ref}>{hasEntered ? children : fallback}</div>;
}
