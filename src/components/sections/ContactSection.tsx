"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import MagneticButton from "@/components/ui/MagneticButton";

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.identity.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      id="contact"
      className="pointer-events-none relative z-10 flex min-h-[88vh] flex-col justify-between border-t border-white/[0.06] bg-[#08090B]/55 pt-28 pb-10 backdrop-blur-[2px] md:pt-36 [&_*]:pointer-events-auto"
    >
      <div className="mx-auto w-full max-w-[1400px] px-6 md:px-12">
        <div className="mb-6 font-mono text-xs uppercase tracking-[0.22em] text-[#929298]">
          [ 08 / FINALE ]
        </div>

        <h2 className="font-display text-[clamp(3rem,8vw,7.5rem)] font-medium leading-[0.95] tracking-[-0.035em] text-[#F5F5F2]">
          Let’s build
          <br />
          something{" "}
          <span className="font-serif italic text-[#FF7548]">remarkable.</span>
        </h2>

        {/* Interactive Email + Copy */}
        <div className="mt-12 flex flex-wrap items-center gap-4">
          <MagneticButton
            href={`mailto:${PORTFOLIO_DATA.identity.email}`}
            className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.03] px-6 py-4 font-display text-base text-[#F5F5F2] transition-colors hover:border-[#FF7548] hover:bg-[#FF7548]/10 sm:text-lg"
          >
            <Mail className="h-4 w-4 text-[#FF7548]" />
            <span>{PORTFOLIO_DATA.identity.email}</span>
          </MagneticButton>

          <MagneticButton
            onClick={copyEmail}
            ariaLabel="Copy email address"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.02] px-5 py-4 font-mono text-xs uppercase tracking-wider text-[#929298] transition-colors hover:border-white/35 hover:text-[#F5F5F2]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Email</span>
              </>
            )}
          </MagneticButton>
        </div>

        {/* Socials & Resume */}
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <MagneticButton
            href={PORTFOLIO_DATA.identity.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-[#F5F5F2] transition-colors hover:border-[#FF7548]/60 hover:text-[#FF7548]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </MagneticButton>

          <MagneticButton
            href={PORTFOLIO_DATA.identity.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-[#F5F5F2] transition-colors hover:border-[#FF7548]/60 hover:text-[#FF7548]"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </MagneticButton>

          <MagneticButton
            href={PORTFOLIO_DATA.identity.resumePath}
            download="Ashwath_SK_Resume.pdf"
            className="inline-flex items-center gap-2 rounded-full bg-[#FF7548] px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-[#08090B] transition-colors hover:bg-[#FFB392]"
          >
            <span>Download Resume</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </MagneticButton>
        </div>
      </div>

      {/* Bottom Footer Bar */}
      <div className="mx-auto mt-20 flex w-full max-w-[1400px] flex-col items-start justify-between gap-6 border-t border-white/10 px-6 pt-8 sm:flex-row sm:items-center md:px-12">
        <div className="space-y-1">
          <p className="font-mono text-xs text-[#F5F5F2]">
            © {currentYear} Ashwath S K
          </p>
          <p className="font-mono text-xs text-[#929298]">
            Designed with curiosity. Built with purpose. —{" "}
            {PORTFOLIO_DATA.identity.location}
          </p>
        </div>

        <MagneticButton
          onClick={scrollToTop}
          ariaLabel="Back to top"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#929298] transition-colors hover:border-[#FF7548] hover:text-[#F5F5F2]"
        >
          <span>Back to Top</span>
          <ArrowUp className="h-3.5 w-3.5 text-[#FF7548]" />
        </MagneticButton>
      </div>
    </footer>
  );
}
