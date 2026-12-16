export type Tone = "dark" | "accent" | "paper";

export const BRAND = {
  handle: "nova_studio",
  bg: "#0E1116",
  accent: "#3D7BFF",
  paper: "#F4F1EA",
  logo: "logo/logo.png" as string | null,
};

export const SCRIPT = {
  dir: "ltr" as "rtl" | "ltr",
  hook: [
    { text: "Motion", tone: "dark" as Tone },
    { text: "Ads", tone: "accent" as Tone },
    { text: "From", tone: "paper" as Tone },
    { text: "Prompts", tone: "dark" as Tone, dot: true },
  ],
  problem: { first: "No timeline.", second: "No keyframes." },
  prompt: {
    label: "Claude Code · motion skill",
    placeholder: "Ask for any motion video…",
    text: "Make a launch ad for my app, ",
    highlight: "15 seconds",
    chip: "nova_studio / motion",
    model: "Opus 5.5",
    done: "Done.",
  },
  results: {
    header: "Your motion videos, ready",
    badge: ["4 videos", "1 prompt"],
    cards: [
      { tag: "Launch", video: "work/clip.mp4", from: 8 } as Card,
      { tag: "Still", image: "work/shot.png" } as Card,
      { tag: "Promo", mock: "Promo" } as Card,
      { tag: "Social", mock: "Social" } as Card,
    ],
  },
  product: { title: "NOVA MOTION", strip: "MOTION SKILL", plus: "Motion skill", by: "BY NOVA_STUDIO" },
  end: { cta: "Comment", ctaPill: "MOTION", sub: "and get the skill in your DMs" },
};

export type Card = { tag: string; video?: string; image?: string; from?: number; mock?: string };
