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
}

export default function MultiAnglePortrait({
  onParallaxUpdate,
}: MultiAnglePortraitProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const activeIdRef = useRef<AngleId>("front");
  const [activeId, setActiveId] = useState<AngleId>("front");
  const [isTouchOrReduced, setIsTouchOrReduced] = useState(true);
  const decodedRef = useRef<Record<AngleId, boolean>>({
    "left-far": false,
    "left-mid": false,
    front: true,
    "right-mid": false,
    "right-far": false,
  });

  useEffect(() => {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setIsTouchOrReduced(touch || reduced);

    if (touch || reduced) return;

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

    return () => clearTimeout(idleTimer);
  }, []);

  // Spring-damped continuous 3D hover + hysteresis-guarded opaque angle switching
  useEffect(() => {
    if (isTouchOrReduced) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let velX = 0;
    let hoverBoost = 0;
    let targetBoost = 0;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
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

    const tick = () => {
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

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [isTouchOrReduced, onParallaxUpdate]);

  return (
    <div ref={cardRef} className="relative h-full w-full will-change-transform">
      {isTouchOrReduced ? (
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
