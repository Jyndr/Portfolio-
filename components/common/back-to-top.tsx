"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { config } from "@/lib/config";
import { scrollToTop } from "@/lib/smooth-scroll";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setVisible(y > 400);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!config.footer.showBackToTop || !visible) return null;

  return (
    <button
      type="button"
      onClick={() => scrollToTop()}
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-[#D8D8D4] bg-[#FFFFFF]/95 text-[#1A1A1A] shadow-[0_8px_24px_rgba(0,0,0,0.09)] backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:bg-[#1A1A1A] hover:text-[#FFFFFF] hover:border-[#1A1A1A] focus-ring cursor-pointer"
      aria-label="Back to top"
      title="Back to Hero"
    >
      <ArrowUp size={18} />
    </button>
  );
}
