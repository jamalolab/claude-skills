/**
 * THE ONLY FILE YOU NEED TO EDIT FOR A NEW BRAND.
 * Everything below is sample content for a fictional brand. Replace every claim,
 * price and name with facts you verified (see references/brand-brief.md).
 *
 * Asset paths are relative to /public. Leave an asset as null and the template
 * draws a labelled placeholder, so the full ad previews before any asset exists.
 * Colours must be 6-digit hex values.
 */
export const brand = {
  name: "BRAND",
  direction: "rtl" as "rtl" | "ltr",

  colors: {
    primary: "#123C9C",
    primaryDeep: "#081D52",
    primaryMid: "#1A50C4",
    accent: "#FFC61A",
    red: "#E8423F",
    white: "#FFFFFF",
  },

  assets: {
    mark: null as string | null, // img/mark.png: square logo symbol
    wordmark: null as string | null, // img/wordmark.png: transparent wordmark
    sprint: null as string | null, // img/sprint.png: crosses the speed-lines transition
    bagPose: null as string | null, // img/bag.png: mascot holding the branded bag
    leanPose: null as string | null, // img/lean.png: end-card pose
    riderClip: null as string | null, // clips/rider.mp4
    doorClip: null as string | null, // clips/door.mp4
    /** Intro edit, played in order. from = start frame in the source clip at 30 fps. */
    intro: [
      { src: null as string | null, from: 18, rate: 1.6, frames: 27, zoom: [1.12, 1] as [number, number], label: "Intro: logo gesture" },
      { src: null as string | null, from: 72, rate: 1.35, frames: 42, zoom: [1, 1] as [number, number], label: "Intro: fast action" },
      { src: null as string | null, from: 129, rate: 0.6, frames: 40, zoom: [1, 1.14] as [number, number], label: "Intro: slow-motion hold" },
    ],
    /** Final mix produced by scripts/mix.py. Set to "mix.wav" after mixing. */
    audio: null as string | null,
  },

  /** The face drawn on the full-screen mask wipe. */
  mascotFace: {
    color: "#FFFFFF",
    features: "#111111",
    ring: "#FFC61A",
    ears: "long" as "long" | "round" | "none",
  },

  /** Three deals. Use only prices you can source. off = real discount percent. */
  currency: "ر.س",
  deals: [
    { img: null as string | null, h: 620, name: "منتج تجريبي 1", size: "500 مل", old: 32.75, now: 17.48, off: 47 },
    { img: null as string | null, h: 560, name: "منتج تجريبي 2", size: "3 قطع", old: 28.25, now: 11.3, off: 60 },
    { img: null as string | null, h: 560, name: "منتج تجريبي 3", size: "240 جم", old: 18.25, now: 4.56, off: 75 },
  ],

  copy: {
    titleWords: ["عروض", "الأسبوع", "وصلت!"] as [string, string, string],
    saveLabel: "وفّر",
    dealTag: "عرض الأسبوع",
    collage: ["كل أسبوع…", "عروض أقوى!"] as [string, string],
    rider: { lead: "وطلبك يوصلك…", key: "في 20 دقيقة!", side: "left" as "left" | "right" },
    door: { lead: "والتوصيل", key: "مجاني!", sub: "لفترة محدودة", side: "right" as "left" | "right" },
    end: { line: "طلبك يوصلك في", highlight: "20 دقيقة", cta: "حمّل التطبيق", chips: ["App Store", "Google Play"] },
  },

  /** Countdown chip. Set enabled:false if the brand has no time promise. */
  timer: {
    enabled: true,
    startSeconds: 20 * 60,
    elapsedSeconds: 138, // chip stops at startSeconds - elapsedSeconds
    label: "طلبك يوصل خلال",
    doneLabel: "وصل!",
  },

  /**
   * Keep this line on every unofficial concept. Set to null only when the brand
   * itself commissioned or approved the ad in writing.
   */
  specLine: "Spec ad concept by YOUR NAME: not an official BRAND advertisement" as string | null,
};
