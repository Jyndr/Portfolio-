"use client";

import { useLayoutEffect, useRef } from "react";
import { observeAnimationLayout } from "@/lib/observe-animation-layout";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./skills-deck.module.css";
import { SectionShell } from "@/components/ui/section-shell";


type SkillCategory = {
  id: string;
  label: string;
  skills: string[];
};

const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "frontend",
    label: "Frontend",
    skills: [
      "React.js",
      "TypeScript",
      "JavaScript",
      "HTML / CSS",
      "Tailwind CSS",
    ],
  },
  {
    id: "backend",
    label: "Backend & DB",
    skills: [
      "Node.js",
      "Express.js",
      "REST APIs",
      "JWT Auth",
      "WebSockets",
      "MongoDB",
      "PostgreSQL",
      "SQL",
      "Redis",
      "Apache Kafka",
    ],
  },
  {
    id: "ai",
    label: "AI & Data",
    skills: [
      "Python",
      "Gemini API",
      "OpenRouter",
      "BERT & NLP",
      "NumPy & Pandas",
      "Matplotlib",
    ],
  },
  {
    id: "cloud",
    label: "Cloud & DevOps",
    skills: [
      "Docker",
      "AWS (EC2)",
      "Nginx",
      "Jenkins",
      "CI/CD",
      "Linux",
      "Git",
      "GitHub",
    ],
  },
  {
    id: "core",
    label: "Core CS",
    skills: [
      "C++",
      "Data Structures",
      "Algorithms",
      "OOP",
      "DBMS",
      "Operating Systems",
      "Computer Networks",
    ],
  },
];

export function TechStackSection() {
  const stageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const stage = stageRef.current;
    if (!stage) return;
    const cards = Array.from(stage.querySelectorAll<HTMLElement>("[data-skill-card]"));
    const media = gsap.matchMedia();
    media.add("(min-width: 960px) and (min-height: 500px)", () => {
      let animation: gsap.Context | undefined;
      let previousFit: boolean | undefined;
      const reconcile = () => {
        const navBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 64;
        const fits = stage.offsetHeight + navBottom + 32 <= window.innerHeight;
        if (fits === previousFit) return;
        previousFit = fits;
        animation?.revert();
        if (!fits) {
          // Preserve readable, natural document flow when the spread cannot fit.
          stage.dataset.spread = "true";
          return;
        }
        animation = gsap.context(() => {
          const positions = () => {
            const bounds = stage.getBoundingClientRect();
            return cards.map((card) => {
              const x = card.offsetLeft;
              const y = card.offsetTop;
              return { x: bounds.width / 2 - card.offsetWidth / 2 - x,
                y: bounds.height / 2 - card.offsetHeight / 2 - y };
            });
          };
          const deckAngles = [-8, -4, 1, 5, 9];
          const finalAngles = [-1.4, 0.8, 1.5, -1, 1.2];
          const timeline = gsap.timeline({
            scrollTrigger: {
              id: "skills-deck", trigger: stage, pin: stage,
              start: () => {
                const navBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 64;
                return `top ${Math.max(navBottom + 12, Math.min(96, window.innerHeight - stage.offsetHeight - 20))}px`;
              }, end: () => `+=${window.innerHeight * 4.5}`,
              scrub: 0.7, pinSpacing: true, invalidateOnRefresh: true,
              onRefresh: (self) => { stage.dataset.spread = (self.animation?.progress() ?? 0) >= 0.72 ? "true" : "false"; },
            },
            onUpdate: function () { stage.dataset.spread = this.progress() >= 0.72 ? "true" : "false"; },
          });
          cards.forEach((card, index) => {
            gsap.set(card, { zIndex: 5 - index });
            timeline.fromTo(card, {
              x: () => positions()[index].x + (index - 2) * 8,
              y: () => positions()[index].y + (index - 2) * 8,
              rotation: deckAngles[index], scale: 1.16,
            }, {
              x: 0, y: 0, rotation: finalAngles[index], scale: 1,
              duration: 1.3, ease: "power1.inOut",
            }, 0.35 + index * 0.65);
          });
          timeline.to({}, { duration: 1.7 });
          const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
          return () => { cancelAnimationFrame(frame); delete stage.dataset.spread; };
        });
      };
      reconcile();
      const stopObserving = observeAnimationLayout([stage, ...cards], reconcile);
      return () => {
        stopObserving();
        animation?.revert();
        delete stage.dataset.spread;
      };
    });
    return () => media.revert();
  }, []);

  return (
    <SectionShell id="tech" index="06" totalIndex="07" label="TOOLS & USAGE"
      title="Skills" description="Core industry technologies I build and ship with."
      quote="Good tools make great builders.">
      <div>
        <div ref={stageRef} className={styles.stage}>
          {SKILL_CATEGORIES.map((category) => (
            <article key={category.id} data-skill-card className={styles.card}
              aria-labelledby={`skill-title-${category.id}`}>
              <div className={styles.face}>
                <h3 id={`skill-title-${category.id}`} className={styles.title}>{category.label}</h3>
                <ul className={styles.skills}>
                  {category.skills.map((skill) => <li key={skill}>{skill}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
