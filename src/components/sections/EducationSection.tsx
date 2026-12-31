"use client";

import React from "react";
import { Award, Sparkles } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export default function EducationSection() {
  return (
    <section
      id="education"
      className="relative z-10 border-t border-white/[0.06] bg-[#08090B]/95 py-28 md:py-36"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="mb-5 font-mono text-xs uppercase tracking-[0.22em] text-[#929298]">
          [ 07 / FOUNDATIONS ]
        </div>

        <h2 className="font-display text-[clamp(2.25rem,5vw,4rem)] font-medium tracking-[-0.03em] text-[#F5F5F2]">
          Education &amp; <span className="font-serif italic text-[#FF7548]">recognition.</span>
        </h2>

        {/* Education Rows */}
        <div className="mt-14 divide-y divide-white/10 border-y border-white/10">
          {PORTFOLIO_DATA.education.map((edu) => (
            <div
              key={edu.institution}
              className="grid grid-cols-1 items-center gap-4 py-8 md:grid-cols-12"
            >
              <div className="md:col-span-5">
                <h3 className="font-display text-2xl font-medium text-[#F5F5F2]">
                  {edu.institution}
                </h3>
                <p className="mt-1 font-mono text-xs text-[#929298]">
                  {edu.location}
                </p>
              </div>
              <div className="md:col-span-4">
                <p className="text-base font-medium text-[#F5F5F2]">
                  {edu.degree}
                </p>
                <p className="mt-0.5 text-sm text-[#929298]">{edu.field}</p>
              </div>
              <div className="md:col-span-3 md:text-right">
                <span className="font-mono text-xs uppercase tracking-wider text-[#929298]">
                  {edu.metricLabel}
                </span>
                <div className="mt-1 font-cabinet text-3xl font-bold text-[#FF7548]">
                  {edu.metricValue}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Achievements & Languages */}
        <div className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="mb-5 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#FF7548]">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              <span>Achievements</span>
            </div>
            <ul className="space-y-4">
              {PORTFOLIO_DATA.achievements.map((ach) => (
                <li
                  key={ach}
                  className="flex items-start gap-3.5 border-b border-white/[0.06] pb-4 text-base text-[#F5F5F2]"
                >
                  <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7548]" />
                  <span>{ach}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-5">
            <div className="mb-5 font-mono text-xs uppercase tracking-[0.2em] text-[#929298]">
              Languages
            </div>
            <div className="space-y-4">
              {PORTFOLIO_DATA.languages.map((lang) => (
                <div
                  key={lang.name}
                  className="flex items-center justify-between border-b border-white/[0.06] pb-4"
                >
                  <span className="font-display text-lg text-[#F5F5F2]">
                    {lang.name}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider text-[#929298]">
                    {lang.level}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
