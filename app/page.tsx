import { RubiksMotionSystem } from "@/components/common/rubiks-motion-system";
import { HeroAboutStage } from "@/sections/hero-about-stage";
import { AchievementsSection } from "@/sections/achievements-section";
import { ProjectsSection } from "@/sections/projects-section";
import { TechStackSection } from "@/sections/tech-stack-section";
import { CodingActivitySection } from "@/sections/coding-activity-section";
import { ContactSection } from "@/sections/contact-section";
import { Footer } from "@/sections/footer";

export default function Home() {
  return (
    <div className="relative bg-[#F8F8F5] min-h-screen text-[#1A1A1A]">
      {/* 3D Rubik's Cube Scroll-Breaking & Revolving Motion System */}
      <RubiksMotionSystem />

      <main className="relative z-10">
        {/* 01 -> 02 Synchronized Hero to About Me Transformation */}
        <HeroAboutStage />
        {/* 03 */}
        <AchievementsSection />
        {/* 04 */}
        <CodingActivitySection />
        {/* 05 */}
        <ProjectsSection />
        {/* 06 */}
        <TechStackSection />
        {/* 07 */}
        <ContactSection />
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

