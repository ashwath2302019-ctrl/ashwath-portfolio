"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import MagneticButton from "@/components/ui/MagneticButton";

const NAV_LINKS = [
  { label: "Work", href: "#work", id: "work" },
  { label: "Experience", href: "#experience", id: "experience" },
  { label: "About", href: "#about", id: "about" },
  { label: "Contact", href: "#contact", id: "contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ["about", "experience", "work", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.01 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleAnchor = (e: React.MouseEvent<HTMLElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-40 transition-all duration-500 ${
          scrolled
            ? "border-b border-white/[0.06] bg-[#08090B]/75 py-3.5 backdrop-blur-md"
            : "bg-transparent py-6"
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 md:px-12">
          {/* Left: ASK. Monogram */}
          <MagneticButton
            href="#hero"
            onClick={(e) => handleAnchor(e, "#hero")}
            className="font-display text-lg font-semibold tracking-tight text-[#F5F5F2] transition-opacity hover:opacity-80"
          >
            ASK<span className="text-[#FF7548]">.</span>
          </MagneticButton>

          {/* Center: Desktop Nav */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-8 md:flex"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleAnchor(e, item.href)}
                  className={`relative py-1 text-sm tracking-wide transition-colors duration-300 ${
                    isActive
                      ? "text-[#F5F5F2]"
                      : "text-[#929298] hover:text-[#F5F5F2]"
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute bottom-0 left-0 h-[1.5px] w-full origin-left bg-[#FF7548] transition-transform duration-300 ${
                      isActive ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Right: Resume CTA & Mobile Toggle */}
          <div className="flex items-center gap-4">
            <MagneticButton
              href={PORTFOLIO_DATA.identity.resumePath}
              download="Ashwath_SK_Resume.pdf"
              className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#F5F5F2] transition-colors duration-300 hover:border-[#FF7548]/60 hover:bg-[#FF7548]/10 sm:inline-flex"
            >
              <span>Download Resume</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#FF7548]" />
            </MagneticButton>

            {/* Mobile Hamburger */}
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="relative z-50 flex h-11 w-11 flex-col items-center justify-center gap-1.5 md:hidden"
            >
              <span
                className={`h-[1.5px] w-6 bg-[#F5F5F2] transition-all duration-300 ${
                  mobileOpen ? "translate-y-[4.5px] rotate-45" : ""
                }`}
              />
              <span
                className={`h-[1.5px] w-6 bg-[#F5F5F2] transition-all duration-300 ${
                  mobileOpen ? "-translate-y-[4.5px] -rotate-45" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Menu */}
      <div
        className={`fixed inset-0 z-30 flex flex-col justify-between bg-[#08090B]/95 px-8 pb-12 pt-28 backdrop-blur-xl transition-all duration-500 md:hidden ${
          mobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <nav className="flex flex-col gap-6">
          {NAV_LINKS.map((item, idx) => (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => handleAnchor(e, item.href)}
              style={{ transitionDelay: mobileOpen ? `${idx * 60}ms` : "0ms" }}
              className={`font-display text-4xl font-medium tracking-tight text-[#F5F5F2] transition-all duration-500 ${
                mobileOpen
                  ? "translate-y-0 opacity-100"
                  : "translate-y-6 opacity-0"
              }`}
            >
              <span className="mr-4 font-mono text-xs text-[#FF7548]">
                0{idx + 1}
              </span>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="space-y-4 border-t border-white/10 pt-6">
          <a
            href={PORTFOLIO_DATA.identity.resumePath}
            download="Ashwath_SK_Resume.pdf"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#FF7548]/50 bg-[#FF7548]/10 px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-[#F5F5F2]"
          >
            <span>Download Resume</span>
            <ArrowUpRight className="h-4 w-4 text-[#FF7548]" />
          </a>
          <p className="text-center font-mono text-xs text-[#929298]">
            {PORTFOLIO_DATA.identity.location}
          </p>
        </div>
      </div>
    </>
  );
}
