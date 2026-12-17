"use client";

import Link from "next/link";
import { enabledNavigation } from "@/lib/config";
import { useActiveSection } from "@/hooks/use-active-section";
import { scrollToSection } from "@/lib/smooth-scroll";
import { cn } from "@/lib/utils";

export function Navbar() {
  const active = useActiveSection(enabledNavigation.map((item) => item.href));

  return (
    <header className="fixed top-0 left-0 right-0 z-50 py-3.5 sm:py-5 [@media(max-height:660px)]:py-2.5 px-3 sm:px-8 flex items-center justify-center pointer-events-none">
      {/* Centered Floating Navigation Pill */}
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto flex items-center gap-0.5 sm:gap-1 px-2 sm:px-3 md:px-4 lg:px-5 py-1.5 sm:py-2 [@media(max-height:660px)]:py-1 rounded-full bg-[#FFFFFF]/92 backdrop-blur-md border border-[#E6E6E6] shadow-[0_6px_24px_rgba(0,0,0,0.045)] transition-all duration-300 min-w-0 max-w-[calc(100vw-1.5rem)] overflow-x-auto scrollbar-none"
      >
        {enabledNavigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active === item.href ? "location" : undefined}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection(item.href);
            }}
            className={cn(
              "shrink-0 text-xs sm:text-[13px] md:text-[13.5px] lg:text-[15px] font-medium transition-all duration-200 rounded-full px-2.5 sm:px-3 md:px-3.5 lg:px-4 py-1.5 sm:py-2 [@media(max-height:660px)]:py-1 whitespace-nowrap",
              active === item.href
                ? "bg-[#F0F0ED] text-[#1A1A1A] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)]"
                : "text-[#555555] hover:text-[#1A1A1A] hover:bg-[#F7F7F5]"
            )}
          >
            {item.title}
          </Link>
        ))}
      </nav>
    </header>
  );
}
