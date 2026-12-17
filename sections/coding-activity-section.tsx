"use client";

import { useEffect, useState } from "react";
import {
  Flame,
  CheckCircle,
  TrendingUp,
  Award,
  Trophy,
  Globe,
  Zap,
  Calendar,
  GitBranch,
  Star,
  Users,
  FolderGit2,
  GitCommit,
  Code2,
  Github,
} from "lucide-react";
import { SectionShell } from "@/components/ui/section-shell";
import { InteractiveHeatmap, HeatmapDay } from "@/components/common/heatmap";
import { config } from "@/lib/config";

type LeetCodeData = {
  isAvailable: boolean;
  totalSolved?: number | null;
  easySolved?: number | null;
  mediumSolved?: number | null;
  hardSolved?: number | null;
  contestRating?: number | null;
  rating?: number | null;
  globalRanking?: number | null;
  streak?: number | null;
  totalActiveDays?: number | null;
  heatmap?: HeatmapDay[];
};

type GitHubPinnedRepo = {
  name: string;
  description: string;
  url: string;
  stars: number;
  language: string;
};

type GitHubData = {
  isAvailable: boolean;
  totalContributions?: number | null;
  repositories?: number | null;
  followers?: number | null;
  following?: number | null;
  totalStars?: number | null;
  pinnedRepositories?: GitHubPinnedRepo[];
  pinnedRepos?: GitHubPinnedRepo[];
  contributionCalendar?: HeatmapDay[];
  heatmap?: HeatmapDay[];
};

export function CodingActivitySection() {
  const [activeTab, setActiveTab] = useState<"leetcode" | "github">("leetcode");
  const [leetcodeData, setLeetcodeData] = useState<LeetCodeData | null>(null);
  const [githubData, setGithubData] = useState<GitHubData | null>(null);

  useEffect(() => {
    async function loadData() {
      const [lcRes, ghRes] = await Promise.allSettled([
        fetch("/api/leetcode"),
        fetch("/api/github"),
      ]);

      if (lcRes.status === "fulfilled" && lcRes.value.ok) {
        try {
          setLeetcodeData(await lcRes.value.json());
        } catch {
          setLeetcodeData({ isAvailable: false });
        }
      } else {
        setLeetcodeData({ isAvailable: false });
      }

      if (ghRes.status === "fulfilled" && ghRes.value.ok) {
        try {
          setGithubData(await ghRes.value.json());
        } catch {
          setGithubData({ isAvailable: false });
        }
      } else {
        setGithubData({ isAvailable: false });
      }
    }

    loadData();
  }, []);

  const formatStat = (val: number | null | undefined, isAvailable: boolean | undefined): string => {
    if (val === null || val === undefined || isAvailable === false) {
      return "--";
    }
    return val.toLocaleString();
  };

  const leetcodeStats = [
    {
      label: "Total Solved",
      value: formatStat(leetcodeData?.totalSolved, leetcodeData?.isAvailable),
      icon: Flame,
      iconBg: "bg-emerald-500/12 text-emerald-600",
    },
    {
      label: "Easy Solved",
      value: formatStat(leetcodeData?.easySolved, leetcodeData?.isAvailable),
      icon: CheckCircle,
      iconBg: "bg-green-500/12 text-green-600",
    },
    {
      label: "Medium Solved",
      value: formatStat(leetcodeData?.mediumSolved, leetcodeData?.isAvailable),
      icon: TrendingUp,
      iconBg: "bg-amber-500/12 text-amber-600",
    },
    {
      label: "Hard Solved",
      value: formatStat(leetcodeData?.hardSolved, leetcodeData?.isAvailable),
      icon: Award,
      iconBg: "bg-rose-500/12 text-rose-600",
    },
    {
      label: "Contest Rating",
      value: formatStat(leetcodeData?.contestRating ?? leetcodeData?.rating, leetcodeData?.isAvailable),
      icon: Trophy,
      iconBg: "bg-orange-500/12 text-orange-600",
    },
    {
      label: "Global Rank",
      value: formatStat(leetcodeData?.globalRanking, leetcodeData?.isAvailable),
      icon: Globe,
      iconBg: "bg-sky-500/12 text-sky-600",
    },
    {
      label: "Current Streak",
      value:
        leetcodeData?.streak !== null && leetcodeData?.streak !== undefined && leetcodeData?.isAvailable
          ? `${leetcodeData.streak} Days`
          : "--",
      icon: Zap,
      iconBg: "bg-emerald-500/12 text-emerald-600",
    },
    {
      label: "Active Days",
      value: formatStat(leetcodeData?.totalActiveDays, leetcodeData?.isAvailable),
      icon: Calendar,
      iconBg: "bg-teal-500/12 text-teal-600",
    },
  ];

  const githubStats = [
    {
      label: "Total Contributions",
      value: formatStat(githubData?.totalContributions, githubData?.isAvailable),
      icon: GitCommit,
      iconBg: "bg-emerald-500/12 text-emerald-600",
    },
    {
      label: "Repositories",
      value: formatStat(githubData?.repositories, githubData?.isAvailable),
      icon: GitBranch,
      iconBg: "bg-emerald-500/12 text-emerald-600",
    },
    {
      label: "Total Stars",
      value: formatStat(githubData?.totalStars, githubData?.isAvailable),
      icon: Star,
      iconBg: "bg-amber-500/12 text-amber-600",
    },
    {
      label: "Followers",
      value: formatStat(githubData?.followers, githubData?.isAvailable),
      icon: Users,
      iconBg: "bg-blue-500/12 text-blue-600",
    },
  ];

  const pinnedList = githubData?.pinnedRepositories ?? githubData?.pinnedRepos ?? [];
  const totalContributionsText =
    githubData?.totalContributions !== null &&
    githubData?.totalContributions !== undefined &&
    githubData?.isAvailable
      ? `${githubData.totalContributions.toLocaleString()} contributions in the last year`
      : "Contributions in the last year";

  const platformSwitcher = (
    <div
      role="tablist"
      aria-label="Coding platform activity switcher"
      className="inline-flex items-center gap-1 p-1 rounded-full bg-[#FFFFFF] border border-[#E6E6E6] shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "leetcode"}
        onClick={() => setActiveTab("leetcode")}
        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
          activeTab === "leetcode"
            ? "bg-[#1A1A1A] text-[#FFFFFF] font-semibold"
            : "text-[#666666] hover:text-[#1A1A1A] hover:bg-[#F7F7F5]"
        }`}
      >
        <Code2 size={13} />
        <span>LeetCode</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "github"}
        onClick={() => setActiveTab("github")}
        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
          activeTab === "github"
            ? "bg-[#1A1A1A] text-[#FFFFFF] font-semibold"
            : "text-[#666666] hover:text-[#1A1A1A] hover:bg-[#F7F7F5]"
        }`}
      >
        <Github size={13} />
        <span>GitHub</span>
      </button>
    </div>
  );

  return (
    <SectionShell
      id="leetcode"
      index="04"
      totalIndex="07"
      label={activeTab === "leetcode" ? "PROBLEM SOLVING" : "GITHUB & CODE"}
      title={activeTab === "leetcode" ? "LeetCode" : "GitHub"}
      description={
        activeTab === "leetcode"
          ? "Consistent practice. Steady progress."
          : "Building in public."
      }
      quote={activeTab === "leetcode" ? "One problem at a time." : "Code. Commit. Grow."}
      rightAction={platformSwitcher}
    >
      <div className={activeTab === "leetcode" ? "flex flex-col gap-6" : "hidden"}>
        {/* Top 8 Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {leetcodeStats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-3.5 p-4 rounded-2xl border border-[#E6E6E6] bg-[#FFFFFF] shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:-translate-y-1 hover:shadow-md transition-all duration-200"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.iconBg} shrink-0`}>
                  <Icon size={19} />
                </div>
                <div>
                  <span className="text-xl sm:text-2xl font-serif font-extrabold text-[#1A1A1A] block">
                    {item.value}
                  </span>
                  <span className="text-xs font-medium text-[#666666] block">{item.label}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Contribution Heatmap Dashboard Card */}
        <div className="p-6 rounded-2xl border border-[#E6E6E6] bg-[#FFFFFF] shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between mb-4 gap-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#666666]">
              Problem Solving Activity
            </h4>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setActiveTab("github")}
                className="text-xs font-semibold text-[#666666] hover:text-[#1A1A1A] transition-colors cursor-pointer"
              >
                GitHub Graph →
              </button>
              <a
                href={config.socials.leetcode.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#1A1A1A] hover:underline"
              >
                View Profile ↗
              </a>
            </div>
          </div>
          <InteractiveHeatmap data={leetcodeData?.heatmap || []} variant="leetcode" />
        </div>
      </div>

      <div className={activeTab === "github" ? "flex flex-col gap-6" : "hidden"}>
        {/* Top 4 Stat Cards - Uniform Design */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {githubStats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-3.5 p-4 rounded-2xl border border-[#E6E6E6] bg-[#FFFFFF] shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:-translate-y-1 hover:shadow-md transition-all duration-200"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.iconBg} shrink-0`}>
                  <Icon size={19} />
                </div>
                <div>
                  <span className="text-xl sm:text-2xl font-serif font-extrabold text-[#1A1A1A] block">
                    {item.value}
                  </span>
                  <span className="text-xs font-medium text-[#666666] block">{item.label}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Contribution Heatmap Container */}
        <div className="p-6 rounded-2xl border border-[#E6E6E6] bg-[#FFFFFF] shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#666666]">
                Contribution Heatmap
              </h4>
              <p className="text-sm font-bold text-[#16a34a] mt-0.5">
                {totalContributionsText}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab("leetcode")}
                className="text-xs font-semibold text-[#666666] hover:text-[#1A1A1A] transition-colors cursor-pointer"
              >
                ← LeetCode Graph
              </button>
              <a
                href={config.socials.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#1A1A1A] hover:underline"
              >
                GitHub Profile ↗
              </a>
            </div>
          </div>
          <InteractiveHeatmap
            data={githubData?.contributionCalendar ?? githubData?.heatmap ?? []}
            variant="github"
          />
        </div>

        {/* Pinned Repositories Row */}
        {pinnedList.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#666666] mb-3">
              Pinned Repositories
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {pinnedList.slice(0, 3).map((repo) => (
                <a
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col justify-between p-4 rounded-2xl border border-[#E6E6E6] bg-[#FFFFFF] hover:-translate-y-1 hover:shadow-md transition-all duration-200 shadow-[0_4px_20px_rgba(0,0,0,0.02)]"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <FolderGit2 size={16} className="text-[#1A1A1A]" />
                      <span className="text-xs font-bold text-[#1A1A1A] truncate">{repo.name}</span>
                    </div>
                    <p className="text-xs text-[#666666] line-clamp-2">
                      {repo.description || "No description provided."}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-[#666666]">
                    <span className="flex items-center gap-1 font-mono">
                      <span className="w-2 h-2 rounded-full bg-[#1A1A1A]" />
                      {repo.language}
                    </span>
                    <span className="flex items-center gap-1 font-medium">
                      <Star size={12} />
                      {repo.stars}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </SectionShell>
  );
}
