"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";

interface PullToRefreshProps {
  scrollRef: React.RefObject<HTMLElement | null>;
}

const TRIGGER_THRESHOLD = 54;
const MAX_PULL = 80;

export default function PullToRefresh({ scrollRef }: PullToRefreshProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const startYRef = useRef<number | null>(null);
  const pullingRef = useRef(false);
  const pullDistanceRef = useRef(0);
  const refreshingRef = useRef(false);

  useEffect(() => {
    refreshingRef.current = refreshing;
  }, [refreshing]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    // En /assistant el scroll vive dentro del chat; no interceptar ahí
    if (pathname.startsWith("/assistant")) return;

    const isEligible = () => {
      if (window.innerWidth >= 1024) return false;
      if (refreshingRef.current) return false;
      if (document.body.classList.contains("lock-scroll")) return false;
      return el.scrollTop <= 0 && window.scrollY <= 0;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || !isEligible()) {
        startYRef.current = null;
        return;
      }
      startYRef.current = e.touches[0].clientY;
      pullingRef.current = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (startYRef.current === null || e.touches.length !== 1) return;
      if (el.scrollTop > 0 || document.body.classList.contains("lock-scroll")) {
        startYRef.current = null;
        pullingRef.current = false;
        pullDistanceRef.current = 0;
        setIsPulling(false);
        setPullDistance(0);
        return;
      }

      const deltaY = e.touches[0].clientY - startYRef.current;
      if (deltaY > 8) {
        if (!pullingRef.current) setIsPulling(true);
        pullingRef.current = true;
        const damped = Math.min(MAX_PULL, (deltaY - 8) * 0.48);
        pullDistanceRef.current = damped;
        setPullDistance(damped);
      } else if (pullingRef.current) {
        pullDistanceRef.current = 0;
        setIsPulling(false);
        setPullDistance(0);
      }
    };

    const onTouchEnd = () => {
      if (!pullingRef.current) {
        startYRef.current = null;
        return;
      }

      const dist = pullDistanceRef.current;
      startYRef.current = null;
      pullingRef.current = false;
      setIsPulling(false);

      if (dist >= TRIGGER_THRESHOLD) {
        setRefreshing(true);
        setPullDistance(TRIGGER_THRESHOLD);
        startTransition(() => {
          router.refresh();
        });
        setTimeout(() => {
          setRefreshing(false);
          setPullDistance(0);
          pullDistanceRef.current = 0;
        }, 700);
      } else {
        setPullDistance(0);
        pullDistanceRef.current = 0;
      }
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [pathname, router, scrollRef]);

  const active = pullDistance > 0 || refreshing || isPending;
  if (!active) return null;

  const progress = Math.min(1, pullDistance / TRIGGER_THRESHOLD);
  const spinning = refreshing || isPending;

  return (
    <div
      className="no-print pointer-events-none fixed inset-x-0 top-0 z-[70] flex justify-center lg:hidden"
      style={{
        paddingTop: "calc(0.5rem + env(safe-area-inset-top))",
        transform: `translateY(${Math.round(pullDistance * 0.65)}px)`,
        opacity: Math.max(0.25, progress),
        transition: isPulling ? "none" : "transform 220ms ease, opacity 220ms ease",
      }}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/95 text-orange-500 shadow-xl shadow-black/60 backdrop-blur-md">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={spinning ? "animate-spin" : ""}
          style={
            spinning
              ? undefined
              : { transform: `rotate(${Math.round(progress * 260)}deg)` }
          }
        >
          <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
          <path d="M21 3v5h-5" />
        </svg>
      </div>
    </div>
  );
}
