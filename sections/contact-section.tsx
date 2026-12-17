"use client";

import { useState } from "react";
import { ArrowUpRight, ArrowDown, Check } from "lucide-react";
import { config } from "@/lib/config";
import { SectionShell } from "@/components/ui/section-shell";
import { ContactForm } from "@/components/forms/contact-form";

export function ContactSection() {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleEmailClick = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText(config.contact.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
    window.location.href = `mailto:${config.contact.email}`;
  };

  const quickLinks = [
    {
      label: "X / Twitter",
      href: config.socials.twitter,
      isResume: false,
    },
    {
      label: "LinkedIn",
      href: config.socials.linkedin.url,
      isResume: false,
    },
    {
      label: "GitHub",
      href: config.socials.github.url,
      isResume: false,
    },
    {
      label: "Resume",
      href: config.personal.resume,
      isResume: true,
    },
  ];

  return (
    <SectionShell
      id="contact"
      index="07"
      totalIndex="07"
      label="GET IN TOUCH"
      title="Let's Build Something."
      description="Open to opportunities, collaborations and interesting conversations."
      quote="Good Ideas Better People."
    >
      <div className="flex flex-col items-center gap-10 w-full">
        {/* Centered Contact Form */}
        <div className="w-full max-w-2xl">
          <ContactForm />
        </div>

        {/* Direct Email & Pill Links Below Form */}
        <div className="flex flex-col items-center gap-6 w-full max-w-2xl text-center">
          <button
            type="button"
            onClick={handleEmailClick}
            className="group inline-flex flex-col items-center gap-1.5 cursor-pointer focus-ring rounded-lg px-3 py-1"
          >
            <span className="text-xl sm:text-3xl font-serif font-medium tracking-tight text-[#1A1A1A] border-b border-[#1A1A1A]/25 group-hover:border-[#1A1A1A] pb-1.5 transition-colors break-all">
              {config.contact.email}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#666666] group-hover:text-[#1A1A1A] transition-colors">
              {copiedEmail ? (
                <>
                  <Check size={12} className="text-emerald-600" />
                  <span className="text-emerald-600 font-semibold">Copied to clipboard!</span>
                </>
              ) : (
                <span>Click to copy &amp; mail</span>
              )}
            </span>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {quickLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFFFFF] border border-[#E6E6E6] text-xs font-mono font-semibold uppercase tracking-wider text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#FFFFFF] hover:border-[#1A1A1A] hover:-translate-y-0.5 transition-all duration-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
              >
                {item.isResume ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                ) : null}
                <span>{item.label}</span>
                {item.isResume ? <ArrowDown size={13} /> : <ArrowUpRight size={13} />}
              </a>
            ))}
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
