"use client";

import { useLayoutEffect, useRef } from "react";
import { observeAnimationLayout } from "@/lib/observe-animation-layout";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ExternalLink, Github } from "lucide-react";
import { sortedProjects } from "@/lib/config";
import { SectionShell } from "@/components/ui/section-shell";
import { Button } from "@/components/ui/primitives";
import { ProjectAestheticVisual } from "@/components/common/project-aesthetic-visual";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const cards = cardRefs.current.filter((card): card is HTMLElement => !!card);
    if (!stage || cards.length < 2) return;

    // Context restores animation styles and pinning during unmount and Strict Mode.
    const context = gsap.context(() => {
      stage.dataset.stacking = "true";
      const setActiveCard = (active: number) => {
        cards.forEach((card, index) => {
          card.inert = index !== active;
        });
      };
      cards.forEach((card, index) => {
        const direction = index % 2 ? 1 : -1;
        gsap.set(card, {
          zIndex: index + 1,
          transformOrigin: "50% 0%",
          autoAlpha: index === 0 ? 1 : 0,
          xPercent: index === 0 ? 0 : direction * 18,
          yPercent: index === 0 ? 0 : -120,
          rotation: index === 0 ? -1 : direction * 8,
          scale: 1,
        });
      });
      setActiveCard(0);

      // Reserve start and end hold buffers so the first and last cards stay centered comfortably.
      const entryHold = 0.55;
      const exitHold = 0.65;
      const timeline = gsap.timeline({
        scrollTrigger: {
          id: "project-stack",
          trigger: stage,
          pin: stage,
          start: () => {
            const navBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 64;
            const top = Math.max(navBottom + 12, window.innerHeight * 0.54 - stage.offsetHeight / 2);
            return `top ${top}px`;
          },
          end: () =>
            `+=${(cards.length - 1 + entryHold + exitHold) * Math.max(900, window.innerHeight * 1.2)}`,
          scrub: 0.7,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          // Keep covered cards out of keyboard navigation; also works in reverse.
          const active = Math.min(cards.length - 1, Math.max(0,
            Math.floor(timeline.time() - entryHold + 0.15)));
          setActiveCard(active);
        },
      });
      timeline.to({}, { duration: entryHold });
      for (let index = 1; index < cards.length; index++) {
        const at = timeline.duration();
        const direction = index % 2 ? 1 : -1;
        // Reveal early, then let every scroll increment move the opaque card.
        timeline.to(cards[index], { autoAlpha: 1, duration: 0.12, ease: "none" }, at);
        timeline.to(cards[index], {
          xPercent: 0, yPercent: 0,
          rotation: direction * 1.3, duration: 1, ease: "none",
        }, at);
        for (let previous = 0; previous < index; previous++) {
          const depth = index - previous;
          timeline.to(cards[previous], {
            scale: Math.max(0.86, 1 - depth * 0.045),
            y: -Math.min(depth, 4) * 14,
            rotation: (previous % 2 ? 1 : -1) * 1.3,
            duration: 1, ease: "none",
          }, at);
        }
      }
      timeline.to({}, { duration: exitHold });

      const stopObserving = observeAnimationLayout([stage, ...cards]);
      return () => {
        stopObserving();
        delete stage.dataset.stacking;
        cards.forEach((card) => { card.inert = false; });
      };
    });
    return () => context.revert();
  }, []);

  return (
    <SectionShell
      sectionRef={sectionRef}
      id="projects"
      index="05"
      totalIndex="07"
      label="FEATURED WORK"
      title="Selected Projects"
      description="Scroll through featured builds highlighting scalable architecture, clean backend design, and full-stack engineering."
      quote="Build Ship Learn Repeat."
      className="projects-section"
    >
      <div>
      <div
        ref={stageRef}
        className="project-stack relative w-full sm:w-[94%] lg:w-[90%] max-w-[1100px] mx-auto"
      >
        {sortedProjects.map((project, idx) => (
          <article
            key={project.id}
            id={`project-${project.id}`}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className="project-stack-card w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center p-5 sm:p-6 rounded-2xl bg-[#FAFAF8] border border-[#E8E8E5] shadow-[0_18px_48px_rgba(0,0,0,0.08)]"
          >
            {/* Left Details */}
            <div className="lg:col-span-6 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded bg-[#F5F5F2] border border-[#E8E8E5] text-[#1A1A1A]">
                    {project.category}
                  </span>
                  <span className="text-xs font-mono text-[#666666]">
                    {project.year}
                  </span>
                </div>

                <h3 className="text-[22px] sm:text-[26px] font-serif font-medium text-[#1A1A1A]">
                  {project.title}
                </h3>
                <p className="mt-3 text-xs sm:text-sm text-[#666666] leading-relaxed">
                  {project.summary}
                </p>

                {/* Tech Stack Pills */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-md bg-[#F5F5F2] border border-[#E8E8E5] text-xs font-semibold text-[#1A1A1A]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* CTAs */}
                <div className="mt-5 flex items-center gap-3">
                  {project.live ? (
                    <Button
                      as="a"
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="primary"
                      size="sm"
                    >
                      <span>Live Demo</span>
                      <ExternalLink size={14} />
                    </Button>
                  ) : null}

                  {project.github ? (
                    <Button
                      as="a"
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outline"
                      size="sm"
                    >
                      <span>View Code</span>
                      <Github size={14} />
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Right Aesthetic Visual Frame */}
            <div className="lg:col-span-6 w-full">
              <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-xs">
                {project.image ? (
                  <div className="relative w-full h-full bg-[#121212] border border-[#E8E8E5] rounded-xl overflow-hidden">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <ProjectAestheticVisual projectId={project.id} />
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      </div>
    </SectionShell>
  );
}
