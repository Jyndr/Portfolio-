"use client";

import { useState } from "react";
import Image from "next/image";
import { ExternalLink, Github, ChevronLeft, ChevronRight } from "lucide-react";
import { sortedProjects } from "@/lib/config";
import { SectionShell } from "@/components/ui/section-shell";
import { Button } from "@/components/ui/primitives";
import { ProjectAestheticVisual } from "@/components/common/project-aesthetic-visual";

export function ProjectsSection() {
  const [currentProject, setCurrentProject] = useState(0);

  const prevProject = () => {
    setCurrentProject((prev) => (prev - 1 + sortedProjects.length) % sortedProjects.length);
  };

  const nextProject = () => {
    setCurrentProject((prev) => (prev + 1) % sortedProjects.length);
  };

  const nextIndex = (currentProject + 1) % sortedProjects.length;
  const nextTitle = sortedProjects[nextIndex]?.shortTitle ?? "Next";

  return (
    <SectionShell
      id="projects"
      index="04"
      totalIndex="08"
      label="FEATURED WORK"
      title="Selected Projects"
      description="A selection of recent projects highlighting scalable architecture, clean backend design, and full-stack engineering."
      quote="Build Ship Learn Repeat."
    >
      <div className="relative w-full">
        {/* Navigation Bar Header: Clickable Project Tabs + Prominent Prev/Next Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-2">
          <div className="flex flex-wrap items-center gap-2">
            {sortedProjects.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setCurrentProject(idx)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
                  idx === currentProject
                    ? "bg-[#1A1A1A] text-[#FFFFFF] font-semibold shadow-xs"
                    : "bg-[#FFFFFF] border border-[#E6E6E6] text-[#666666] hover:text-[#1A1A1A] hover:border-[#1A1A1A]/40"
                }`}
              >
                <span className="font-mono text-[11px] opacity-75">0{idx + 1}</span>
                <span>{p.shortTitle}</span>
              </button>
            ))}
          </div>

          {/* Prominent Prev & Next Project Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={prevProject}
              aria-label="Previous Project"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E6E6E6] bg-[#FFFFFF] text-xs font-semibold text-[#1A1A1A] hover:bg-[#F5F5F2] transition-all shadow-xs cursor-pointer"
            >
              <ChevronLeft size={16} />
              <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={nextProject}
              aria-label="Next Project"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A1A1A] text-xs font-semibold text-[#FFFFFF] hover:bg-[#333333] transition-all shadow-sm cursor-pointer"
            >
              <span>Next: {nextTitle}</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Horizontal Carousel Track Window */}
        <div className="w-full overflow-hidden rounded-2xl">
          <div
            className="flex transition-transform duration-300 ease-in-out"
            style={{
              transform: `translateX(-${currentProject * 100}%)`,
            }}
          >
            {sortedProjects.map((project) => (
              <div
                key={project.id}
                id={`project-${project.id}`}
                className="w-full shrink-0 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center p-6 sm:p-8 rounded-2xl bg-[#FAFAF8] border border-[#E8E8E5] shadow-xs"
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

                    <h3 className="text-2xl sm:text-3xl font-serif font-medium text-[#1A1A1A]">
                      {project.title}
                    </h3>
                    <p className="mt-3 text-xs sm:text-sm text-[#666666] leading-relaxed">
                      {project.summary}
                    </p>

                    {/* Tech Stack Pills */}
                    <div className="mt-5 flex flex-wrap gap-1.5">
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
                    <div className="mt-7 flex items-center gap-3">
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
                  <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden shadow-xs">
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
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionShell>
  );
}

