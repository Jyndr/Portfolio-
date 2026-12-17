import { config } from "@/lib/config";

export const HEART_VIEWBOX = {
  width: 640,
  height: 740,
  startX: 320,
  startY: 180,
  endX: 320,
  endY: 680,
} as const;

export const LEFT_HEART_PATH =
  "M320 180 C220 -25 40 20 40 200 C40 390 220 570 320 680";

export const RIGHT_HEART_PATH =
  "M320 180 C420 -25 600 20 600 200 C600 390 420 570 320 680";

export type HeartMilestone = {
  id: "hackcrux" | "knight" | "pupil" | "problems" | "icpc";
  branch: "left" | "right";
  /** Normalized progress along its branch SVG path (0..1) */
  pathFraction: number;
  /** Scroll window [fadeInStart, holdStart, holdEnd, fadeOutEnd] within [0..1] */
  window: [number, number, number, number];
  /** Typographic importance tier */
  tier: "secondary" | "flagship";
  title: string;
  meta: string;
  bullets: string[];
  image: string;
  imageAlt: string;
  imageRatio: string;
  tiltDeg: number;
  link?: {
    label: string;
    url: string;
  };
};

export const HEART_MILESTONES: HeartMilestone[] = [
  {
    id: "hackcrux",
    branch: "right",
    pathFraction: 0.24,
    window: [0.18, 0.215, 0.28, 0.305],
    tier: "flagship",
    title: "HackCrux.",
    meta: "2025 · FIRST PLACE",
    bullets: [
      "LNMIIT Jaipur",
      "Winner of Problem Statement 2",
      "29–30 March 2025",
    ],
    image: "/assets/achievements/hackcrux-certificate.png",
    imageAlt: "HackCrux 2025 First Place Certificate of Excellence awarded to Jayendra Patel",
    imageRatio: "1920 / 1056",
    tiltDeg: 1.0,
    link: {
      label: "View Certificate",
      url:
        config.achievements[1]?.certificate ||
        "https://verification.givemycertificate.com/v/ace727b1-862f-4180-a536-e784b00f1f13",
    },
  },
  {
    id: "knight",
    branch: "left",
    pathFraction: 0.38,
    window: [0.315, 0.345, 0.4, 0.425],
    tier: "secondary",
    title: "Knight.",
    meta: "LEETCODE",
    bullets: ["Contest rating: 1901", "Top 4.73% globally"],
    image: "/assets/achievements/leetcode-knight.webp",
    imageAlt: "LeetCode Knight profile showing 1,901 contest rating and Top 4.73% global standing",
    imageRatio: "1812 / 906",
    tiltDeg: -1.4,
    link: {
      label: "LeetCode",
      url: config.socials.leetcode.url,
    },
  },
  {
    id: "pupil",
    branch: "right",
    pathFraction: 0.48,
    window: [0.435, 0.465, 0.52, 0.545],
    tier: "secondary",
    title: "Pupil.",
    meta: "CODEFORCES",
    bullets: [`Maximum rating: ${config.problemSolving.codeforces.maxRating}`],
    image: "/assets/achievements/codeforces-pupil.webp",
    imageAlt: "Codeforces Pupil profile showing jatin_23 and 1225 contest rating",
    imageRatio: "1264 / 757",
    tiltDeg: 1.4,
    link: {
      label: "Codeforces",
      url: config.socials.codeforces.url,
    },
  },
  {
    id: "problems",
    branch: "left",
    pathFraction: 0.62,
    window: [0.555, 0.585, 0.64, 0.665],
    tier: "secondary",
    title: "1700+",
    meta: "PROBLEMS SOLVED",
    bullets: [
      "Consistent algorithmic problem solving",
      `${config.problemSolving.codingDays}+ active days · ${config.problemSolving.contestsParticipated}+ contests`,
    ],
    image: "/assets/achievements/codolio-stats.webp",
    imageAlt: "Codolio activity heatmap and active coding streak statistics",
    imageRatio: "1104 / 302",
    tiltDeg: -1.1,
    link: {
      label: "Codolio",
      url: config.socials.codolio.url,
    },
  },
  {
    id: "icpc",
    branch: "right",
    pathFraction: 0.78,
    window: [0.675, 0.71, 0.785, 0.818],
    tier: "flagship",
    title: "ICPC.",
    meta: "2026 · REGIONALIST",
    bullets: ["ICPC Asia West Regionalist", "Amritapuri Onsite"],
    image: "/assets/achievements/icpc-logo.webp",
    imageAlt: "ICPC Foundation official logo",
    imageRatio: "1 / 1",
    tiltDeg: 1.0,
  },
];
