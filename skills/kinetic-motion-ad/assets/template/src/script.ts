// ─────────────────────────────────────────────────────────────
//  EVERYTHING YOU CHANGE PER AD LIVES IN THIS FILE.
//  Brand, copy, cards, CTA. Scene timing lives in timing.json.
// ─────────────────────────────────────────────────────────────

export type Tone = "dark" | "accent" | "paper";

export const BRAND = {
  handle: "your_brand", // shown under the logo, "_" is coloured with the accent
  bg: "#121212", // dark base
  accent: "#FF4D2E", // the ONE hero colour (backgrounds flips, highlights, glow)
  paper: "#F2F2EE", // light flip background
  logo: null as string | null, // e.g. "logo/logo.png" inside public/ (transparent PNG). null = text mark
};

export const SCRIPT = {
  dir: "rtl" as "rtl" | "ltr", // "rtl" for Arabic copy, "ltr" for English

  // one word per beat (timing.json beats.hook should equal this length)
  hook: [
    { text: "فيديو", tone: "dark" as Tone },
    { text: "موشن", tone: "accent" as Tone },
    { text: "بطلب", tone: "paper" as Tone },
    { text: "واحد", tone: "dark" as Tone, dot: true },
  ],

  // the old way, then a slash cuts it
  problem: { first: "بلا تايملاين.", second: "بلا كيفريمز." },

  prompt: {
    label: "Claude Code · motion skill",
    placeholder: "اطلب أي فيديو موشن…",
    text: "اعملي إعلان موشن لمنتجي مدته ",
    highlight: "15 ثانية", // gets the accent pill
    chip: "your_brand / motion",
    model: "Opus 5.5",
    done: "جاهز.", // big word on the accent screen after "send"
  },

  results: {
    header: "هي فيديوهات الموشن تبعك",
    badge: ["4 فيديوهات", "طلب واحد"],
    // 4 cards, first one is read first (right in RTL, left in LTR).
    // media: put files in public/work/. video = mp4 (vertical looks best), image = png/jpg/webp.
    // No media? leave both out and a branded mock screen is drawn with `mock` as its title.
    cards: [
      { tag: "App Promo", mock: "App" } as Card,
      { tag: "AI Ad", mock: "Ad" } as Card,
      { tag: "Product", mock: "Product" } as Card,
      { tag: "SaaS", mock: "SaaS" } as Card,
    ],
  },

  product: {
    title: "CLAUDE CODE", // Latin, huge, on the accent screen (2 lines in 9:16)
    strip: "MOTION SKILL", // outline marquee behind the second half
    plus: "مهارة الموشن", // "+ ..." on the paper screen
    by: "BY YOUR_BRAND",
  },

  end: {
    cta: "علّق", // white word
    ctaPill: "موشن", // word inside the accent pill
    sub: "وبيوصلك رابط المهارة عالخاص",
  },
};

export type Card = {
  tag: string;
  video?: string; // "work/clip.mp4"
  image?: string; // "work/shot.png"
  from?: number; // seconds into the video to start
  mock?: string;
};
