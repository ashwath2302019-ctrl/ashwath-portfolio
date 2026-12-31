"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PORTFOLIO_DATA } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

export default function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const statRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        gsap.fromTo(
          ".story-line",
          { y: 48, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.22,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 72%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      // Count-up stats
      PORTFOLIO_DATA.story.stats.forEach((stat, idx) => {
        const el = statRefs.current[idx];
        if (!el) return;

        if (reducedMotion) {
          el.textContent = formatStat(stat.value, stat.decimals, stat.padZero, stat.suffix);
          return;
        }

        const counter = { val: 0 };
        gsap.to(counter, {
          val: stat.value,
          duration: 1.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = formatStat(
              counter.val,
              stat.decimals,
              stat.padZero,
              stat.suffix
            );
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-10 border-t border-white/[0.06] bg-[#08090B]/70 py-28 backdrop-blur-[2px] md:py-40"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="mb-10 font-mono text-xs uppercase tracking-[0.22em] text-[#929298]">
          [ 02 / THE NARRATIVE ]
        </div>

        {/* Progressive Statement */}
        <h2 className="font-display text-[clamp(2.5rem,6.5vw,5.75rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[#F5F5F2]">
          <span className="story-line block">
            {PORTFOLIO_DATA.story.lines[0]}
          </span>
          <span className="story-line block text-[#FF7548]">
            {PORTFOLIO_DATA.story.lines[1]}
          </span>
        </h2>

        <p className="story-line mt-10 max-w-2xl text-lg leading-relaxed text-[#929298] md:text-xl">
          {PORTFOLIO_DATA.story.bio}
        </p>

        {/* Editorial Achievement Numbers (No Cards) */}
        <div className="mt-20 grid grid-cols-2 border-t border-white/10 md:mt-28 md:grid-cols-4">
          {PORTFOLIO_DATA.story.stats.map((stat, idx) => (
            <div
              key={stat.label}
              className={`py-8 pr-6 md:py-10 ${
                idx < 3 ? "md:border-r md:border-white/10" : ""
              } ${idx % 2 === 0 ? "border-r border-white/10 md:border-r" : "pl-6 md:pl-8"} ${
                idx > 0 ? "md:pl-8" : ""
              } ${idx >= 2 ? "border-t border-white/10 md:border-t-0" : ""}`}
            >
              <div className="font-cabinet text-4xl font-extrabold tracking-tight text-[#F5F5F2] sm:text-5xl lg:text-6xl">
                <span
                  ref={(el) => {
                    statRefs.current[idx] = el;
                  }}
                >
                  {formatStat(stat.value, stat.decimals, stat.padZero, stat.suffix)}
                </span>
              </div>
              <p className="mt-3 font-mono text-xs uppercase tracking-[0.18em] text-[#929298]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function formatStat(
  val: number,
  decimals: number,
  padZero: boolean,
  suffix: string
) {
  if (decimals > 0) {
    return `${val.toFixed(decimals)}${suffix}`;
  }
  const rounded = Math.round(val);
  if (padZero && rounded < 10) {
    return `0${rounded}${suffix}`;
  }
  return `${rounded.toLocaleString("en-US")}${suffix}`;
}
