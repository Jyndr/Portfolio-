"use client";

import { useLayoutEffect } from "react";
import {
  Code2,
  Cpu,
  Zap,
  GraduationCap,
  Briefcase,
  Target,
  Sparkles,
} from "lucide-react";
import { config } from "@/lib/config";
import { syncHeroAboutTransition } from "@/lib/hero-about-transition";
import { Container } from "@/components/ui/primitives";

export function AboutSection({
  embedded = false,
  includeSectionId = true,
}: {
  embedded?: boolean;
  includeSectionId?: boolean;
}) {
  useLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    syncHeroAboutTransition(
      y,
      y,
      window.innerWidth,
      window.innerHeight,
      reduced,
      true
    );
  }, []);

  const highlights = [
    { title: "Full Stack Developer", icon: Code2 },
    { title: "Backend Focused", icon: Cpu },
    { title: "Problem Solver", icon: Zap },
    { title: "AI Engineer", icon: Sparkles },
  ];

  return (
    <section
      id={includeSectionId ? "about" : undefined}
      aria-label="About Me"
      className={`${
        embedded
          ? "md:h-full py-16 md:pt-[76px] lg:pt-[86px] md:pb-6 lg:pb-8 [@media(max-height:740px)]:md:pt-[72px] [@media(max-height:740px)]:md:pb-4 [@media(max-height:660px)]:md:pt-[64px] [@media(max-height:660px)]:md:pb-3"
          : "page-section min-h-screen py-20 lg:py-24"
      } flex flex-col justify-center relative scroll-mt-0`}
    >
      <Container className="w-full flex flex-col justify-center px-6 sm:px-10 lg:px-16">
        {/* Header Row */}
        <div className="mb-5 sm:mb-7 xl:mb-9 [@media(max-height:740px)]:mb-3 [@media(max-height:660px)]:mb-2">
          <div data-about-header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-xs font-semibold tracking-[0.2em] text-[#666666] uppercase font-mono">
                GET TO KNOW ME
              </span>
              <h2 className="mt-1 text-3xl sm:text-4xl lg:text-5xl [@media(max-height:740px)]:text-4xl [@media(max-height:660px)]:text-3xl font-serif font-medium tracking-tight text-[#1A1A1A] leading-[1.08]">
                About Me
              </h2>
            </div>
          </div>
        </div>

        {/* Section Body */}
        <div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-10 [@media(max-height:740px)]:gap-6 [@media(max-height:660px)]:gap-4 items-center">
            {/* Left Column: Editorial Statements + Bio & Skill Badges */}
            <div className="md:col-span-6 flex flex-col justify-center">
              <div
                aria-label="Engineering philosophy"
                className="mb-3.5 xl:mb-5 [@media(max-height:740px)]:mb-2 [@media(max-height:660px)]:mb-1.5 flex flex-wrap items-baseline gap-x-4 sm:gap-x-5 gap-y-1"
              >
                <span
                  data-story-statement="0"
                  className="text-2xl sm:text-3xl lg:text-[2.1rem] xl:text-[2.5rem] [@media(max-height:740px)]:text-[1.7rem] [@media(max-height:660px)]:text-[1.45rem] font-serif font-medium tracking-tight text-[#1A1A1A]"
                >
                  I solve.
                </span>
                <span
                  data-story-statement="1"
                  className="text-2xl sm:text-3xl lg:text-[2.1rem] xl:text-[2.5rem] [@media(max-height:740px)]:text-[1.7rem] [@media(max-height:660px)]:text-[1.45rem] font-serif font-medium tracking-tight text-[#1A1A1A]"
                >
                  I design.
                </span>
                <span
                  data-story-statement="2"
                  className="text-2xl sm:text-3xl lg:text-[2.1rem] xl:text-[2.5rem] [@media(max-height:740px)]:text-[1.7rem] [@media(max-height:660px)]:text-[1.45rem] font-serif italic font-medium tracking-tight text-[#10B981]"
                >
                  I build.
                </span>
              </div>

              <div data-about-bio>
                <p className="text-[#1A1A1A] text-base sm:text-[17px] [@media(max-height:740px)]:text-[14px] [@media(max-height:660px)]:text-[13px] leading-relaxed [@media(max-height:660px)]:leading-snug font-serif">
                  {config.personal.intro}
                </p>
                <p className="mt-2.5 [@media(max-height:660px)]:mt-1.5 text-[#666666] text-sm sm:text-[15px] [@media(max-height:740px)]:text-[13px] [@media(max-height:660px)]:text-[12px] leading-relaxed [@media(max-height:660px)]:leading-snug">
                  {config.about.description}
                </p>

                {/* Skill Badges Grid */}
                <div className="mt-4 xl:mt-6 [@media(max-height:740px)]:mt-3 [@media(max-height:660px)]:mt-2.5 grid grid-cols-2 gap-2.5 sm:gap-3 [@media(max-height:660px)]:gap-2">
                  {highlights.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 xl:p-3.5 [@media(max-height:740px)]:p-2.5 [@media(max-height:660px)]:p-2 rounded-xl border border-[#E6E6E6] bg-[#FFFFFF] transition-transform hover:-translate-y-0.5"
                      >
                        <div className="flex h-8 w-8 sm:h-9 sm:w-9 [@media(max-height:660px)]:h-7 [@media(max-height:660px)]:w-7 items-center justify-center rounded-lg bg-[#F7F7F5] text-[#1A1A1A] shrink-0">
                          <Icon size={15} />
                        </div>
                        <span className="text-xs sm:text-sm [@media(max-height:660px)]:text-[11.5px] font-semibold text-[#1A1A1A] leading-tight">
                          {item.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Three Info Cards Originating From Cubelets */}
            <div className="md:col-span-6 flex flex-col gap-3 xl:gap-4 [@media(max-height:740px)]:gap-2.5 [@media(max-height:660px)]:gap-2">
              {/* Education Card */}
              <div data-about-card-slot="0" className="relative" style={{ contain: "layout style" }}>
                <div
                  data-about-card-bloom="0"
                  aria-hidden="true"
                  style={{ display: "none" }}
                  className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 border border-[#E6E6E6]"
                />
                <div
                  data-about-card="0"
                  className="relative p-4 sm:p-5 xl:p-6 [@media(max-height:740px)]:p-3.5 [@media(max-height:660px)]:p-3 rounded-2xl border border-[#E6E6E6] bg-[#FFFFFF]"
                >
                  <div
                    data-about-card-content="0"
                    className="flex items-start gap-4"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F7F5] text-[#1A1A1A] shrink-0">
                      <GraduationCap size={20} />
                    </div>
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#666666] block">
                        Education
                      </span>
                      <h4 className="text-sm sm:text-base font-bold text-[#1A1A1A] mt-0.5">
                        {config.education.degree}
                      </h4>
                      <p className="text-xs sm:text-[13px] text-[#666666] mt-0.5">
                        {config.education.college} • {config.education.duration}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Background & Experience Card */}
              <div data-about-card-slot="1" className="relative" style={{ contain: "layout style" }}>
                <div
                  data-about-card-bloom="1"
                  aria-hidden="true"
                  style={{ display: "none" }}
                  className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 border border-[#E6E6E6]"
                />
                <div
                  data-about-card="1"
                  className="relative p-4 sm:p-5 xl:p-6 [@media(max-height:740px)]:p-3.5 [@media(max-height:660px)]:p-3 rounded-2xl border border-[#E6E6E6] bg-[#FFFFFF]"
                >
                  <div
                    data-about-card-content="1"
                    className="flex items-start gap-4"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F7F5] text-[#1A1A1A] shrink-0">
                      <Briefcase size={20} />
                    </div>
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#666666] block">
                        Background &amp; Experience
                      </span>
                      <h4 className="text-sm sm:text-base font-bold text-[#1A1A1A] mt-0.5">
                        Full Stack &amp; Backend Engineering
                      </h4>
                      <p className="text-xs sm:text-[13px] text-[#666666] mt-0.5">
                        2+ years of hands-on experience building production REST APIs, distributed workflows, and AI platform tools.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Current Focus Card */}
              <div data-about-card-slot="2" className="relative" style={{ contain: "layout style" }}>
                <div
                  data-about-card-bloom="2"
                  aria-hidden="true"
                  style={{ display: "none" }}
                  className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 border border-[#E6E6E6]"
                />
                <div
                  data-about-card="2"
                  className="relative p-4 sm:p-5 xl:p-6 [@media(max-height:740px)]:p-3.5 [@media(max-height:660px)]:p-3 rounded-2xl border border-[#E6E6E6] bg-[#FFFFFF]"
                >
                  <div
                    data-about-card-content="2"
                    className="flex items-start gap-4"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F7F5] text-[#1A1A1A] shrink-0">
                      <Target size={20} />
                    </div>
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#666666] block">
                        Current Focus
                      </span>
                      <h4 className="text-sm sm:text-base font-bold text-[#1A1A1A] mt-0.5">
                        Distributed Systems &amp; Real-time AI Architecture
                      </h4>
                      <p className="text-xs sm:text-[13px] text-[#666666] mt-0.5">
                        Building scalable event-driven systems using Node.js, Redis, Kafka, and LLM orchestration tools.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
