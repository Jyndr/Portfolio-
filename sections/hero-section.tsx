"use client";

import { useLayoutEffect } from "react";
import { Download } from "lucide-react";
import { config } from "@/lib/config";
import { syncHeroAboutTransition } from "@/lib/hero-about-transition";
import { TerminalText } from "@/components/common/terminal-text";
import { FadeIn } from "@/components/common/motion";
import { Button, Container } from "@/components/ui/primitives";

export function HeroSection({ embedded = false }: { embedded?: boolean }) {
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
  const typingItems = [
    "System Design",
    "Backend Development",
    "Distributed Systems",
    "AI Engineering",
    "DevOps",
    "REST APIs",
    "Problem Solving",
  ];

  return (
    <section
      id="hero"
      className={`${
        embedded ? "h-full" : "page-section min-h-screen"
      } flex flex-col justify-center pt-20 sm:pt-24 lg:pt-20 [@media(max-height:700px)]:pt-16 pb-8 [@media(max-height:660px)]:pb-4 relative scroll-mt-0`}
    >
      <Container className="w-full px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
          {/* Left Column: Minimal Name & Intro */}
          <div id="hero-story-content" className="md:col-span-6 lg:col-span-6">
            <FadeIn className="flex flex-col items-start justify-center">
              <h1 className="text-[clamp(2.4rem,5vw,4.5rem)] [@media(max-height:660px)]:text-[clamp(2.1rem,4.2vw,3.1rem)] font-serif font-medium tracking-tight text-[#1A1A1A] leading-[1.03]">
                {config.personal.firstName}
                <br />
                {config.personal.lastName}
              </h1>
              <p className="mt-3 sm:mt-4 [@media(max-height:660px)]:mt-2 text-xs sm:text-sm font-semibold text-[#1A1A1A] uppercase tracking-[0.2em]">
                {config.personal.role}
              </p>

              <div className="mt-4 sm:mt-5 [@media(max-height:660px)]:mt-3 w-full max-w-lg">
                <TerminalText items={typingItems} />
              </div>

              <div className="mt-6 sm:mt-8 [@media(max-height:660px)]:mt-4 flex items-center">
                <Button
                  as="a"
                  href={config.hero.secondaryButton.link}
                  variant="primary"
                  size="lg"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Download Resume</span>
                  <Download size={15} />
                </Button>
              </div>
            </FadeIn>
          </div>

          {/* Right Column: 3D Rubik's Cube Centerpiece Anchor */}
          <div className="md:col-span-6 lg:col-span-6 flex flex-col items-center md:items-end justify-center relative w-full min-h-[280px] sm:min-h-[340px] md:min-h-[min(56svh,440px)]">
            {/* The anchor target measured dynamically by RubiksMotionSystem */}
            <div
              id="hero-cube-anchor"
              className="w-[min(80vw,330px)] h-[min(80vw,330px)] md:w-[min(34vw,56svh,440px)] md:h-[min(34vw,56svh,440px)] flex items-center justify-center relative pointer-events-none lg:translate-x-2"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
