"use client";

import React, { useEffect, useRef, useState } from "react";

type AngleId = "left-far" | "left-mid" | "front" | "right-mid" | "right-far";

interface AngleSlot {
  id: AngleId;
  src: string;
  preloadImmediate: boolean;
}

const ANGLE_SLOTS: AngleSlot[] = [
  { id: "left-far", src: "/assets/portraits/left-far.webp", preloadImmediate: false },
  { id: "left-mid", src: "/assets/portraits/left-mid.webp", preloadImmediate: true },
  { id: "front", src: "/assets/portraits/front.webp", preloadImmediate: true },
  { id: "right-mid", src: "/assets/portraits/right-mid.webp", preloadImmediate: true },
  { id: "right-far", src: "/assets/portraits/right-far.webp", preloadImmediate: false },
];

interface MultiAnglePortraitProps {
  onParallaxUpdate?: (x: number, y: number, hoverBoost: number) => void;
  inView?: boolean;
}

export default function MultiAnglePortrait({
  onParallaxUpdate,
  inView = true,
}: MultiAnglePortraitProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const activeIdRef = useRef<AngleId>("front");
  const [activeId, setActiveId] = useState<AngleId>("front");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hasFinePointer, setHasFinePointer] = useState(true);
  const [isTouchCapable, setIsTouchCapable] = useState(false);
  const inViewRef = useRef(inView);
  const decodedRef = useRef<Record<AngleId, boolean>>({
    "left-far": false,
    "left-mid": false,
    front: true,
    "right-mid": false,
    "right-far": false,
  });

  useEffect(() => {
    inViewRef.current = inView;
  }, [inView]);

  useEffect(() => {
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePrefs = () => {
      setReducedMotion(mqReduced.matches);
      setHasFinePointer(window.matchMedia("(any-pointer: fine)").matches);
      setIsTouchCapable(
        window.matchMedia("(pointer: coarse)").matches ||
          "ontouchstart" in window
      );
    };
    updatePrefs();
    mqReduced.addEventListener("change", updatePrefs);

    if (mqReduced.matches) {
      return () => mqReduced.removeEventListener("change", updatePrefs);
    }

    const preloadAndDecode = (slot: AngleSlot) => {
      const img = new Image();
      img.src = slot.src;
      const markReady = () => {
        decodedRef.current[slot.id] = true;
      };
      if (typeof img.decode === "function") {
        img.decode().then(markReady).catch(() => {
          img.onload = markReady;
        });
      } else {
        img.onload = markReady;
      }
    };

    // Preload & decode front + neighbouring mid angles immediately
    ANGLE_SLOTS.filter((s) => s.preloadImmediate).forEach(preloadAndDecode);

    // Lazy-load wider angles once idle
    const idleTimer = setTimeout(() => {
      ANGLE_SLOTS.filter((s) => !s.preloadImmediate).forEach(preloadAndDecode);
    }, 800);

    return () => {
      clearTimeout(idleTimer);
      mqReduced.removeEventListener("change", updatePrefs);
    };
  }, []);

  // Spring-damped continuous 3D head tracking (desktop mouse + mobile entrance & touch drag)
  useEffect(() => {
    if (reducedMotion || !inView) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let velX = 0;
    let hoverBoost = 0;
    let targetBoost = 0;
    let raf = 0;

    // Mobile entrance head-turn state (subtle sweep once hero enters view)
    let introActive = isTouchCapable && !hasFinePointer;
    let introElapsed = 0;
    let lastTime = performance.now();

    // Touch drag state (deliberate horizontal drag only, preserving vertical scroll)
    let touchStartX = 0;
    let touchStartY = 0;
    let dragMode: "none" | "horizontal" | "vertical" = "none";

    const onMove = (e: MouseEvent) => {
      introActive = false;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      const absX = Math.abs(nx);
      const mapped =
        absX <= 0.85
          ? (nx / 0.85) * 0.62
          : Math.sign(nx) * (0.62 + ((absX - 0.85) / 0.15) * 0.38);

      targetX = Math.max(-1, Math.min(1, mapped));
      targetY = ny;
      targetBoost = absX < 0.4 && Math.abs(ny) < 0.6 ? 1 : 0.25;
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      targetBoost = 0;
    };

    const el = cardRef.current;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      dragMode = "none";
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;

      if (dragMode === "none") {
        if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) {
          dragMode = "vertical";
          return;
        }
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          dragMode = "horizontal";
          introActive = false;
        } else {
          return;
        }
      }

      if (dragMode === "horizontal") {
        const width = el?.clientWidth || 260;
        const norm = Math.max(-1, Math.min(1, (dx / (width * 0.45))));
        targetX = norm;
        targetY = 0;
        targetBoost = 0.6;
      }
    };

    const onTouchEnd = () => {
      if (dragMode === "horizontal") {
        targetX = 0;
        targetY = 0;
        targetBoost = 0;
      }
      dragMode = "none";
    };

    const pickAngleWithHysteresis = (v: number, current: AngleId): AngleId => {
      const H = 0.06; // hysteresis deadband prevents rapid flickering near thresholds

      if (current === "front") {
        if (v < -0.22 - H) return decodedRef.current["left-mid"] ? "left-mid" : "front";
        if (v > 0.22 + H) return decodedRef.current["right-mid"] ? "right-mid" : "front";
        return "front";
      }

      if (current === "left-mid") {
        if (v > -0.22 + H) return "front";
        if (v < -0.74 - H && decodedRef.current["left-far"]) return "left-far";
        return "left-mid";
      }

      if (current === "left-far") {
        if (v > -0.74 + H) return decodedRef.current["left-mid"] ? "left-mid" : "front";
        return "left-far";
      }

      if (current === "right-mid") {
        if (v < 0.22 - H) return "front";
        if (v > 0.74 + H && decodedRef.current["right-far"]) return "right-far";
        return "right-mid";
      }

      // right-far
      if (v < 0.74 - H) return decodedRef.current["right-mid"] ? "right-mid" : "front";
      return "right-far";
    };

    const tick = (now: number) => {
      if (!inViewRef.current) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (introActive) {
        introElapsed += dt;
        // Wait 0.7s for entrance reveal, then gently look right -> left -> front
        if (introElapsed > 0.7 && introElapsed < 3.1) {
          const t = (introElapsed - 0.7) / 2.4;
          targetX = Math.sin(t * Math.PI * 2) * 0.42;
          targetBoost = 0.45 * Math.sin(t * Math.PI);
        } else if (introElapsed >= 3.1) {
          targetX = 0;
          targetBoost = 0;
          introActive = false;
        }
      }

      const force = (targetX - curX) * 0.12;
      velX = velX * 0.7 + force;
      curX += velX;
      curY += (targetY - curY) * 0.09;
      hoverBoost += (targetBoost - hoverBoost) * 0.08;

      if (cardRef.current) {
        const rotY = curX * 3.5;
        const rotX = -curY * 2.5;
        const tx = curX * 9;
        const ty = curY * 6;
        cardRef.current.style.transform = `perspective(1100px) translate3d(${tx}px, ${ty}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      }

      onParallaxUpdate?.(curX, curY, hoverBoost);

      const nextId = pickAngleWithHysteresis(curX, activeIdRef.current);
      if (nextId !== activeIdRef.current) {
        activeIdRef.current = nextId;
        setActiveId(nextId);
      }

      raf = requestAnimationFrame(tick);
    };

    if (hasFinePointer) {
      window.addEventListener("mousemove", onMove, { passive: true });
      document.addEventListener("mouseleave", onLeave);
    }
    if (el) {
      el.addEventListener("touchstart", onTouchStart, { passive: true });
      el.addEventListener("touchmove", onTouchMove, { passive: true });
      el.addEventListener("touchend", onTouchEnd, { passive: true });
      el.addEventListener("touchcancel", onTouchEnd, { passive: true });
    }

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      if (hasFinePointer) {
        window.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseleave", onLeave);
      }
      if (el) {
        el.removeEventListener("touchstart", onTouchStart);
        el.removeEventListener("touchmove", onTouchMove);
        el.removeEventListener("touchend", onTouchEnd);
        el.removeEventListener("touchcancel", onTouchEnd);
      }
    };
  }, [reducedMotion, hasFinePointer, isTouchCapable, inView, onParallaxUpdate]);

  return (
    <div
      ref={cardRef}
      className="relative h-full w-full touch-pan-y will-change-transform"
    >
      {reducedMotion ? (
        <img
          src="/assets/portraits/front.webp"
          alt="Ashwath S K — Full Stack Developer and Engineer"
          className="h-full w-full object-contain object-bottom select-none"
        />
      ) : (
        ANGLE_SLOTS.map((slot) => {
          const isActive = slot.id === activeId;
          const shouldMount =
            slot.preloadImmediate || decodedRef.current[slot.id] || isActive;
          if (!shouldMount) return null;

          return (
            <img
              key={slot.id}
              src={slot.src}
              alt={
                slot.id === "front"
                  ? "Ashwath S K — Full Stack Developer and Engineer"
                  : ""
              }
              aria-hidden={slot.id !== "front"}
              style={{
                opacity: 1,
                visibility: isActive ? "visible" : "hidden",
              }}
              className="absolute inset-0 h-full w-full object-contain object-bottom select-none"
            />
          );
        })
      )}
    </div>
  );
}
