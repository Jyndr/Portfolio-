import { config } from "@/lib/config";
import { SectionShell } from "@/components/ui/section-shell";
import { FadeIn } from "@/components/common/motion";

export function TechStackSection() {
  const stackCategories = [
    {
      title: "Languages",
      skills: config.skills.languages,
    },
    {
      title: "Frontend",
      skills: config.skills.frontend,
    },
    {
      title: "Backend",
      skills: config.skills.backend,
    },
    {
      title: "Databases & Messaging",
      skills: config.skills.databases,
    },
    {
      title: "Cloud & DevOps",
      skills: [...config.skills.cloud, ...config.skills.devops],
    },
    {
      title: "AI & NLP",
      skills: config.skills.ai,
    },
    {
      title: "Core CS",
      skills: config.skills.fundamentals,
    },
  ];

  return (
    <SectionShell
      id="tech"
      index="05"
      label="TOOLS & USAGE"
      title="Skills"
      description="Technologies that power my work."
      quote="Good tools make great builders."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stackCategories.map((cat) => (
          <FadeIn key={cat.title}>
            <div className="flex flex-col p-5 sm:p-6 rounded-2xl border border-[#E6E6E6] bg-[#FFFFFF] h-full">
              <h3 className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wider mb-4 pb-2 border-b border-[#E6E6E6]">
                {cat.title}
              </h3>
              <div className="flex flex-col gap-2.5">
                {cat.skills.map((skill) => (
                  <div key={skill} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A]" />
                    <span className="text-xs font-medium text-[#666666]">{skill}</span>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        ))}
      </div>
    </SectionShell>
  );
}

