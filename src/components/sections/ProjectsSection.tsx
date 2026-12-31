"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Award } from "lucide-react";
import { PORTFOLIO_DATA, ProjectItem } from "@/data/portfolio";
import {
  SolarTwinVisual,
  PumpTwinVisual,
  FinanceTrackerVisual,
  WeBuildWebsiteVisual,
} from "@/components/projects/ProjectVisuals";
import SolarTwinShowcase from "@/components/projects/SolarTwinShowcase";
import PumpTwinShowcase from "@/components/projects/PumpTwinShowcase";
import ProjectCaseStudyModal from "@/components/projects/ProjectCaseStudyModal";
import MagneticButton from "@/components/ui/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

export default function ProjectsSection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const featuredSolar = PORTFOLIO_DATA.projects[0];
  const featuredPump = PORTFOLIO_DATA.projects[1];
  const remainingProjects = PORTFOLIO_DATA.projects.slice(2);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const totalWidth = track.scrollWidth - window.innerWidth;
      if (totalWidth <= 0) return;

      gsap.to(track, {
        x: -totalWidth,
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: () => `+=${totalWidth}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      });
    });

    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
      const cards = track.querySelectorAll(".mobile-project-card");
      cards.forEach((card) => {
        gsap.from(card, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true,
          },
        });
      });
    });

    return () => mm.revert();
  }, []);

  const renderVisual = (type: ProjectItem["visualType"]) => {
    switch (type) {
      case "solar":
        return <SolarTwinVisual />;
      case "pump":
        return <PumpTwinVisual />;
      case "finance":
        return <FinanceTrackerVisual />;
      case "website":
        return <WeBuildWebsiteVisual />;
    }
  };

  return (
    <div id="work" className="relative z-10">
      {/* Project 01: Full-Screen Scroll-Controlled 3D Solar Panel Digital Twin */}
      <SolarTwinShowcase
        project={featuredSolar}
        onExplore={(proj) => setSelectedProject(proj)}
      />

      {/* Project 02: Full-Screen Scroll-Controlled 3D Pump Monitoring Digital Twin */}
      <PumpTwinShowcase
        project={featuredPump}
        onExplore={(proj) => setSelectedProject(proj)}
      />

      {/* Projects 03–04: Horizontal Scroll Showcase */}
      <section
        ref={wrapperRef}
        className="relative overflow-hidden border-t border-white/[0.06] bg-[#08090B]"
      >
        {/* Mobile Header */}
        <div className="mx-auto max-w-[1400px] px-6 pt-20 pb-8 md:px-12 lg:hidden">
          <div className="mb-3 font-mono text-xs uppercase tracking-[0.22em] text-[#929298]">
            [ 04 / SELECTED CREATIONS ]
          </div>
          <h2 className="font-display text-4xl font-medium tracking-[-0.03em] text-[#F5F5F2]">
            More{" "}
            <span className="font-serif italic text-[#FF7548]">Creations.</span>
          </h2>
        </div>

        <div
          ref={trackRef}
          className="flex flex-col lg:h-screen lg:w-max lg:flex-row lg:items-stretch"
        >
          {remainingProjects.map((project, idx) => {
            const isIvory = project.theme === "ivory";
            return (
              <article
                key={project.id}
                className={`mobile-project-card relative flex w-full shrink-0 flex-col justify-center px-6 py-16 md:px-12 lg:h-screen lg:w-[92vw] lg:px-20 ${
                  isIvory
                    ? "bg-[#F4F1EB] text-[#08090B]"
                    : "bg-[#08090B]/90 text-[#F5F5F2]"
                } ${idx > 0 ? "border-t border-white/10 lg:border-l lg:border-t-0" : ""}`}
              >
                <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
                  {/* Left Info */}
                  <div className="lg:col-span-5">
                    <div className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em]">
                      <span className="text-[#FF7548]">
                        PROJECT {project.number}
                      </span>
                      <span
                        className={
                          isIvory ? "text-[#52525B]" : "text-[#929298]"
                        }
                      >
                        / SELECTED CREATIONS
                      </span>
                    </div>

                    {project.award && (
                      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#FF7548]/40 bg-[#FF7548]/10 px-3 py-1 font-mono text-[11px] text-[#FF7548]">
                        <Award className="h-3.5 w-3.5" />
                        <span>{project.award}</span>
                      </div>
                    )}

                    <h3 className="font-cabinet text-4xl font-bold leading-[1.05] tracking-[-0.03em] md:text-5xl">
                      {project.title}
                      <span
                        className={`mt-1 block text-2xl font-normal md:text-3xl ${
                          isIvory ? "text-[#52525B]" : "text-[#929298]"
                        }`}
                      >
                        {project.subtitle}
                      </span>
                    </h3>

                    <p
                      className={`mt-5 text-base leading-relaxed ${
                        isIvory ? "text-[#3F3F46]" : "text-[#929298]"
                      }`}
                    >
                      {project.description}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className={`rounded-full border px-3 py-1 font-mono text-xs ${
                            isIvory
                              ? "border-[#08090B]/15 bg-[#08090B]/[0.04] text-[#08090B]"
                              : "border-white/10 bg-white/[0.03] text-[#929298]"
                          }`}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-8">
                      <MagneticButton
                        onClick={() => setSelectedProject(project)}
                        className={`inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-xs uppercase tracking-wider transition-colors ${
                          isIvory
                            ? "bg-[#08090B] text-[#F5F5F2] hover:bg-[#FF7548] hover:text-[#08090B]"
                            : "border border-[#FF7548]/50 bg-[#FF7548]/10 text-[#F5F5F2] hover:bg-[#FF7548] hover:text-[#08090B]"
                        }`}
                      >
                        <span>Explore Project</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </MagneticButton>
                    </div>
                  </div>

                  {/* Right Interactive Visualization */}
                  <div className="lg:col-span-7">
                    {renderVisual(project.visualType)}
                  </div>
                </div>

                {/* Oversized Background Number */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute bottom-4 right-8 hidden font-display text-[10rem] font-bold leading-none select-none lg:block ${
                    isIvory ? "text-[#08090B]/[0.04]" : "text-white/[0.03]"
                  }`}
                >
                  {project.number}
                </span>
              </article>
            );
          })}
        </div>
      </section>

      <ProjectCaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
