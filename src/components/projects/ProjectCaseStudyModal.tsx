"use client";

import React, { useEffect } from "react";
import { X, Award } from "lucide-react";
import { ProjectItem } from "@/data/portfolio";

interface ProjectCaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectCaseStudyModal({
  project,
  onClose,
}: ProjectCaseStudyModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md md:p-8"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#101114] p-6 text-[#F5F5F2] shadow-2xl md:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close case study"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#929298] transition-colors hover:border-[#FF7548] hover:text-[#F5F5F2]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[#FF7548]">
          PROJECT {project.number} // CASE STUDY
        </div>

        <h3
          id="case-study-title"
          className="font-cabinet text-3xl font-bold tracking-tight md:text-4xl"
        >
          {project.title} — {project.subtitle}
        </h3>

        {project.award && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#FF7548]/40 bg-[#FF7548]/10 px-3.5 py-1 font-mono text-xs text-[#FFB392]">
            <Award className="h-3.5 w-3.5 text-[#FF7548]" />
            <span>{project.award}</span>
          </div>
        )}

        <p className="mt-5 text-base leading-relaxed text-[#929298]">
          {project.description}
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 border-t border-white/10 pt-6 md:grid-cols-2">
          <div>
            <h4 className="font-mono text-xs uppercase tracking-widest text-[#FF7548]">
              01 / Problem
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#929298]">
              {project.caseStudy.problem}
            </p>
          </div>
          <div>
            <h4 className="font-mono text-xs uppercase tracking-widest text-[#FF7548]">
              02 / Approach
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#929298]">
              {project.caseStudy.approach}
            </p>
          </div>
          <div>
            <h4 className="font-mono text-xs uppercase tracking-widest text-[#FF7548]">
              03 / Contribution
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#929298]">
              {project.caseStudy.contribution}
            </p>
          </div>
          <div>
            <h4 className="font-mono text-xs uppercase tracking-widest text-[#FF7548]">
              04 / Outcome
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#929298]">
              {project.caseStudy.outcome}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-white/10 bg-[#08090B] p-4 font-mono text-xs text-[#929298]">
          Note: {project.caseStudy.simulationNote}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-xs text-[#F5F5F2]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
