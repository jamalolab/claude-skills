import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import TL from "./timeline.json";
import { brand } from "./brand.config";
import { isRTL, theme } from "./theme";
import { artSide, BrandBg, Clip, clamp, copySide, fmtTime, Mark, Picture, Price, Txt, Wordmark } from "./components";
import { Flash, lerp, Rings, Shake, SlashLine } from "./transitions";

const C = theme.colors;
const E = theme.ease;
const A = brand.assets;
const copy = brand.copy;
type Span = [number, number];
const span = (k: "intro" | "title" | "deal1" | "deal2" | "deal3" | "collage" | "rider" | "door" | "end") => TL.scenes[k] as Span;
const align = isRTL ? "flex-end" : "flex-start";
const originSide = isRTL ? "right" : "left";

/** One huge word per beat. The last word sits in an accent box. */
const Punch: React.FC<{ text: string; at: number; out: number; size?: number; box?: boolean }> = ({ text, at, out, size = 230, box = false }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at || f >= out + 4) return null;
  const p = spring({ frame: f - at, fps, config: theme.spring.punch });
  const ex = lerp(f, out, out + 4, 0, 1, E.in);
  const boxW = lerp(f, at + 2, at + 9, 0, 1);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translateY(${-ex * 120}px)`, opacity: 1 - ex }}>
      <div style={{ position: "relative", transform: `scale(${interpolate(p, [0, 1], [1.6, 1])})`, filter: `blur(${Math.max(0, 1 - p) * 18}px)`, opacity: Math.min(1, p * 1.4) }}>
        {box && <div style={{ position: "absolute", inset: "6% -6% -2% -6%", background: C.accent, borderRadius: 30, transform: `scaleX(${boxW}) rotate(-2deg)`, transformOrigin: originSide, boxShadow: `0 0 90px ${C.glow}` }} />}
        <Txt size={size} weight={900} color={box ? C.primary : C.white} style={{ position: "relative", padding: box ? "0 40px 30px" : 0 }}>{text}</Txt>
      </div>
    </AbsoluteFill>
  );
};

export const Intro: React.FC<{ claws: boolean }> = ({ claws }) => {
  const f = useCurrentFrame();
  const land = TL.hits.introLand;
  let start = 0;
  const cuts = A.intro.map((c) => {
    const el = (
      <Sequence key={start} from={start} durationInFrames={c.frames}>
        <Clip src={c.src} label={c.label} from={c.from} rate={c.rate} zoom={c.zoom} />
      </Sequence>
    );
    start += c.frames;
    return el;
  });
  return (
    <AbsoluteFill style={{ background: C.accent }}>
      <Shake at={land} amp={22}>{cuts}</Shake>
      {f >= 30 && f < 60 && (
        <AbsoluteFill style={{ pointerEvents: "none", opacity: lerp(f, 30, 36, 0, 0.55) * lerp(f, 52, 60, 1, 0) }}>
          {[...Array(9)].map((_, i) => (
            <div key={i} style={{ position: "absolute", left: ((i * 233 + f * 70) % 2400) - 300, top: 80 + i * 110, width: 340, height: 6, borderRadius: 6, background: C.primary, opacity: 0.35 }} />
          ))}
        </AbsoluteFill>
      )}
      <Rings at={land} color={C.primary} y="86%" size={1300} />
      <Flash at={A.intro[0].frames - 1} len={5} peak={0.9} />
      {claws && (
        <>
          <SlashLine at={78} offY={-170} color={C.primary} w={12} />
          <SlashLine at={80} color={C.primary} w={16} />
          <SlashLine at={82} offY={170} color={C.primary} w={12} />
        </>
      )}
    </AbsoluteFill>
  );
};

export const Title: React.FC<{ cutLine: boolean }> = ({ cutLine }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const o = span("title")[0];
  const [w1, w2, w3] = TL.hits.titleWords.map((x) => x - o);
  const hit = TL.hits.logo - o;
  const roll = lerp(f, hit - 10, hit, 0, 1);
  const slide = lerp(f, hit + 2, hit + 12, 0, 1);
  const pop = spring({ frame: f - (hit - 10), fps, config: theme.spring.bouncy });
  return (
    <AbsoluteFill>
      <BrandBg />
      <Punch text={copy.titleWords[0]} at={w1} out={w2 - 4} />
      <Punch text={copy.titleWords[1]} at={w2} out={w3 - 4} />
      <Punch text={copy.titleWords[2]} at={w3} out={hit - 12} box />
      {f >= hit - 10 && (
        <Shake at={hit} amp={14}>
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 46, direction: "ltr" }}>
              <div style={{ transform: `translateX(${(1 - roll) * -1100 + (1 - slide) * 400}px) rotate(${(1 - roll) * -720}deg) scale(${pop})` }}>
                <Mark size={330} />
              </div>
              <div style={{ overflow: "hidden", maxWidth: 1100 * slide }}>
                <Wordmark h={170} style={{ transform: `translateX(${(1 - slide) * -120}px)` }} />
              </div>
            </div>
          </AbsoluteFill>
        </Shake>
      )}
      <Rings at={hit} size={1500} />
      <Flash at={hit} len={6} color={C.accent} peak={0.35} />
      {cutLine && <SlashLine at={durationInFrames - 16} angle={22} color="#ffffff" w={10} />}
    </AbsoluteFill>
  );
};

export const DealCard: React.FC<{ i: number; land: number; hidePriceUntil?: number; cutLine: boolean }> = ({ i, land, hidePriceUntil, cutLine }) => {
  const d = brand.deals[i];
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const pIn = spring({ frame: f - 1, fps, config: theme.spring.snappy });
  const float = Math.sin(f / 14) * 8;
  const tag = spring({ frame: f - 4, fps, config: theme.spring.snappy });
  const name = spring({ frame: f - 6, fps, config: theme.spring.snappy });
  const cs = land - 16;
  const strike = lerp(f, cs - 4, cs + 4, 0, 1);
  const val = d.old + (d.now - d.old) * lerp(f, cs, land, 0, 1);
  const priceIn = spring({ frame: f - (hidePriceUntil ?? 8), fps, config: theme.spring.snappy });
  const qIn = spring({ frame: f - 8, fps, config: theme.spring.bouncy });
  const badge = spring({ frame: f - (land + 3), fps, config: theme.spring.bouncy });
  const landPunch = f >= land ? 1 + 0.14 * Math.exp(-(f - land) / 4) : 1;
  const hidden = hidePriceUntil !== undefined && f < hidePriceUntil;
  const shown = hidden ? qIn : priceIn;
  const dir = isRTL ? -1 : 1;
  return (
    <AbsoluteFill>
      <BrandBg />
      <div style={{ position: "absolute", ...artSide(60), top: 20, fontFamily: theme.font, fontWeight: 900, fontSize: 640, color: "transparent", WebkitTextStroke: `3px ${C.accent}1A`, transform: `translateY(${interpolate(f, [0, 90], [30, -30], clamp)}px)` }}>0{i + 1}</div>
      <div style={{ position: "absolute", ...artSide(280), top: 130, width: 680, height: 820, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", width: 640, height: 640, borderRadius: "50%", background: `radial-gradient(circle, ${C.accent}45, transparent 65%)`, transform: `scale(${pIn})` }} />
        <div style={{ position: "relative", transform: `translateY(${interpolate(pIn, [0, 1], [260, 0]) + float}px) rotate(${interpolate(pIn, [0, 1], [-25, -3])}deg) scale(${interpolate(pIn, [0, 1], [0.5, 1])})`, filter: "drop-shadow(0 50px 60px rgba(0,0,0,0.45))" }}>
          <Picture src={d.img} label={`Product ${i + 1}`} h={d.h} style={{ maxWidth: 600 }} />
        </div>
        <div style={{ position: "absolute", ...artSide(0), top: 30, transform: `scale(${badge}) rotate(${interpolate(badge, [0, 1], [-60, 10])}deg)` }}>
          <div style={{ width: 230, height: 230, borderRadius: "50%", background: C.red, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 40px rgba(0,0,0,0.35)", border: "6px solid #fff" }}>
            <Txt size={32} weight={800}>{copy.saveLabel}</Txt>
            <div style={{ fontFamily: theme.font, fontWeight: 900, fontSize: 80, color: C.white, lineHeight: 1, direction: "ltr" }}>{d.off}%</div>
          </div>
        </div>
      </div>
      <Rings at={land} x={isRTL ? "78%" : "22%"} y="66%" size={700} />
      <div style={{ position: "absolute", ...copySide(140), top: 230, display: "flex", flexDirection: "column", alignItems: align, gap: 16 }}>
        <div style={{ opacity: tag, transform: `translateX(${(1 - tag) * 60 * dir}px)`, background: C.accent, borderRadius: 999, padding: "6px 28px 12px" }}>
          <Txt size={32} color={C.primary}>{copy.dealTag}</Txt>
        </div>
        <div style={{ opacity: name, transform: `translateX(${(1 - name) * 90 * dir}px)`, filter: `blur(${(1 - name) * 8}px)` }}>
          <Txt size={92}>{d.name}</Txt>
        </div>
        <div style={{ opacity: name * 0.9 }}><Txt size={36} weight={600} color={C.dim}>{d.size}</Txt></div>
        <div style={{ position: "relative", marginTop: 18, opacity: Math.min(1, tag * 1.2) }}>
          <Txt size={56} weight={600} color={C.dim} style={{ direction: "ltr" }}>{d.old.toFixed(2)} {brand.currency}</Txt>
          <div style={{ position: "absolute", left: -6, top: "54%", height: 7, borderRadius: 3, background: C.red, width: `${strike * 104}%`, transform: "rotate(-6deg)" }} />
        </div>
        <div style={{ opacity: shown, transform: `scale(${interpolate(shown, [0, 1], [0.6, 1]) * landPunch})`, transformOrigin: `${originSide} center`, filter: f >= land ? `drop-shadow(0 0 34px ${C.glow})` : "none" }}>
          {hidden ? <Txt size={200} weight={900} color={C.accent} style={{ transform: `rotate(${Math.sin(f / 3) * 6}deg)` }}>{isRTL ? "؟" : "?"}</Txt> : <Price value={val.toFixed(2)} size={210} />}
        </div>
      </div>
      {cutLine && <SlashLine at={durationInFrames - 13} />}
    </AbsoluteFill>
  );
};

export const Collage: React.FC<{ flash: boolean }> = ({ flash }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const hit = TL.hits.collage - span("collage")[0];
  const hl = spring({ frame: f - hit, fps, config: theme.spring.bouncy });
  const l1 = spring({ frame: f - 4, fps, config: theme.spring.snappy });
  const rab = spring({ frame: f - (hit + 4), fps, config: theme.spring.bouncy });
  const slots = [
    { x: 90, y: 600, h: 500, r: -12, d: 2, from: [-900, 300] },
    { x: 400, y: 740, h: 380, r: 10, d: 6, from: [0, 900] },
    { x: 640, y: 700, h: 420, r: -6, d: 10, from: [600, -900] },
  ];
  return (
    <AbsoluteFill>
      <BrandBg />
      <div style={{ position: "absolute", ...copySide(120), top: 120, display: "flex", flexDirection: "column", alignItems: align }}>
        <div style={{ opacity: l1, transform: `translateY(${(1 - l1) * 60}px)`, filter: `blur(${(1 - l1) * 10}px)` }}><Txt size={140} weight={900}>{copy.collage[0]}</Txt></div>
        <div style={{ position: "relative", marginTop: 6, transform: `scale(${interpolate(hl, [0, 1], [1.5, 1])})`, transformOrigin: originSide, opacity: Math.min(1, hl * 1.5) }}>
          <div style={{ position: "absolute", inset: "4px -24px -6px -24px", background: C.accent, borderRadius: 24, transform: "rotate(-2deg)", boxShadow: `0 0 80px ${C.glow}` }} />
          <Txt size={160} color={C.primary} weight={900} style={{ position: "relative", padding: "0 12px 22px" }}>{copy.collage[1]}</Txt>
        </div>
      </div>
      <Shake at={hit} amp={10}>
        {slots.map((s, i) => {
          const p = spring({ frame: f - s.d, fps, config: theme.spring.snappy });
          return (
            <div key={i} style={{ position: "absolute", ...artSide(s.x), top: s.y - s.h / 2 + Math.sin((f + i * 20) / 14) * 10, transform: `translate(${(1 - p) * s.from[0]}px, ${(1 - p) * s.from[1]}px) rotate(${s.r + (1 - p) * 40}deg)`, filter: "drop-shadow(0 30px 30px rgba(0,0,0,0.4))" }}>
              <Picture src={brand.deals[i].img} label={`Product ${i + 1}`} h={s.h} />
            </div>
          );
        })}
        <div style={{ position: "absolute", ...copySide(130), bottom: -50, transform: `translateY(${(1 - rab) * 600}px) rotate(${interpolate(rab, [0, 1], [12, 0])}deg)`, filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.4))" }}>
          <Picture src={A.bagPose} label="Mascot with bag" h={600} />
        </div>
      </Shake>
      <Rings at={hit} x={isRTL ? "74%" : "26%"} y="30%" size={1100} />
      {flash && <Flash at={durationInFrames - 4} len={10} />}
    </AbsoluteFill>
  );
};

const Keyword: React.FC<{ lead: string; word: string; at: number; side: "left" | "right"; top?: number; size?: number; sub?: string; subAt?: number }> = ({ lead, word, at, side, top = 640, size = 120, sub, subAt = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p1 = spring({ frame: f - 4, fps, config: theme.spring.snappy });
  const p2 = spring({ frame: f - at, fps, config: theme.spring.punch });
  const p3 = spring({ frame: f - subAt, fps, config: theme.spring.snappy });
  return (
    <div style={{ position: "absolute", [side]: 110, top, display: "flex", flexDirection: "column", alignItems: side === "left" ? "flex-start" : "flex-end", gap: 4 }}>
      <div style={{ opacity: p1, transform: `translateX(${(1 - p1) * (side === "left" ? -80 : 80)}px)`, filter: `blur(${(1 - p1) * 10}px)` }}><Txt size={size * 0.72}>{lead}</Txt></div>
      <div style={{ position: "relative", opacity: Math.min(1, p2 * 1.5), transform: `scale(${interpolate(p2, [0, 1], [1.6, 1])})`, transformOrigin: side }}>
        <div style={{ position: "absolute", inset: "4px -22px -6px -22px", background: C.accent, borderRadius: 22, transform: "rotate(-2deg)", boxShadow: `0 0 70px ${C.glow}` }} />
        <Txt size={size} weight={900} color={C.primary} style={{ position: "relative", padding: "0 10px 18px" }}>{word}</Txt>
      </div>
      {sub && <div style={{ opacity: p3, transform: `translateY(${(1 - p3) * 30}px)`, marginTop: 10 }}><Txt size={size * 0.5} weight={700}>{sub}</Txt></div>}
    </div>
  );
};

/** Darkens the side that carries the text. Keep copy away from the subject of the shot. */
const SideShade: React.FC<{ side: "left" | "right" }> = ({ side }) => (
  <AbsoluteFill style={{ background: `linear-gradient(${side === "left" ? 90 : 270}deg, ${C.deep}D9, ${C.deep}4D 38%, transparent 55%)` }} />
);

export const Rider: React.FC = () => {
  const k = TL.hits.riderKey - span("rider")[0];
  const r = copy.rider;
  return (
    <AbsoluteFill>
      <Clip src={A.riderClip} label="Delivery rider shot" from={36} rate={1.15} zoom={[1.12, 1]} style={{ filter: "saturate(1.1) contrast(1.06)" }} />
      <SideShade side={r.side} />
      <Keyword lead={r.lead} word={r.key} at={k} side={r.side} top={600} />
      <Rings at={k} x={r.side === "left" ? "22%" : "78%"} y="70%" size={900} />
    </AbsoluteFill>
  );
};

export const Door: React.FC = () => {
  const o = span("door")[0];
  const d = copy.door;
  return (
    <AbsoluteFill>
      <Clip src={A.doorClip} label="Doorstep handover shot" from={12} rate={1.1} zoom={[1.06, 1]} />
      <SideShade side={d.side} />
      <Keyword lead={d.lead} word={d.key} at={TL.timer[1] - o + 4} side={d.side} sub={d.sub} subAt={TL.hits.subKey - o} top={430} size={150} />
    </AbsoluteFill>
  );
};

export const End: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cta = TL.hits.cta - span("end")[0];
  const r = spring({ frame: f - 2, fps, config: theme.spring.smooth });
  const m = spring({ frame: f - 6, fps, config: theme.spring.bouncy });
  const l1 = spring({ frame: f - 14, fps, config: theme.spring.snappy });
  const c = spring({ frame: f - cta, fps, config: theme.spring.bouncy });
  const st = spring({ frame: f - (cta + 8), fps, config: theme.spring.snappy });
  const breathe = 1 + Math.sin(f / 8) * 0.025;
  const e = copy.end;
  const slide = isRTL ? -500 : 500;
  return (
    <AbsoluteFill>
      <BrandBg />
      <div style={{ position: "absolute", ...artSide(220), bottom: -10, transform: `translateX(${(1 - r) * slide}px) translateY(${Math.sin(f / 22) * 6}px)`, filter: "drop-shadow(0 40px 50px rgba(0,0,0,0.45))" }}>
        <Picture src={A.leanPose} label="Mascot end pose" h={A.leanPose ? 990 : 800} />
      </div>
      <div style={{ position: "absolute", ...copySide(150), top: 190, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 34, transform: `scale(${m})`, direction: "ltr" }}>
          <Mark size={190} style={{ transform: `rotate(${(1 - m) * -300}deg)` }} />
          <Wordmark h={135} />
        </div>
        <div style={{ opacity: l1, transform: `translateY(${(1 - l1) * 30}px)`, display: "flex", gap: 18, direction: brand.direction }}>
          <Txt size={64}>{e.line}</Txt>
          <Txt size={64} color={C.accent}>{e.highlight}</Txt>
        </div>
        <div style={{ transform: `scale(${c * breathe})`, background: C.accent, borderRadius: 999, padding: "16px 80px 28px", boxShadow: `0 0 80px ${C.glow}` }}>
          <Txt size={60} color={C.primary} weight={900}>{e.cta}</Txt>
        </div>
        <div style={{ display: "flex", gap: 18, opacity: st, transform: `translateY(${(1 - st) * 20}px)`, direction: "ltr" }}>
          {e.chips.map((s) => (
            <div key={s} style={{ border: "2px solid rgba(255,255,255,0.5)", borderRadius: 14, padding: "10px 22px", fontFamily: theme.font, fontWeight: 600, fontSize: 24, color: C.white }}>{s}</div>
          ))}
        </div>
      </div>
      <Rings at={6} x={isRTL ? "72%" : "28%"} y="25%" size={900} />
      {brand.specLine && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: theme.font, fontWeight: 600, fontSize: 18, color: "rgba(255,255,255,0.6)", opacity: st, direction: "ltr" }}>{brand.specLine}</div>
      )}
    </AbsoluteFill>
  );
};

/** Countdown chip that runs across scenes and stops when the order arrives. */
export const Timer: React.FC = () => {
  const g = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cfg = brand.timer;
  const [t0, tStop, tEnd] = TL.timer;
  if (!cfg.enabled || g < t0 || g >= tEnd) return null;
  const elapsed = interpolate(g, [t0, tStop], [0, cfg.elapsedSeconds], clamp);
  const stopped = g >= tStop;
  const inP = spring({ frame: g - t0, fps, config: theme.spring.snappy });
  const big = lerp(g, span("rider")[0] - 4, span("rider")[0] + 8, 0, 1) * lerp(g, span("door")[0] + 30, span("door")[0] + 40, 1, 0.6);
  const done = spring({ frame: g - tStop, fps, config: theme.spring.bouncy });
  const out = lerp(g, tEnd - 6, tEnd, 1, 0, E.in);
  const scale = (0.85 + big * 0.35 + (stopped ? done * 0.15 : 0)) * inP;
  return (
    <div style={{ position: "absolute", top: 54, left: 64, transformOrigin: "left top", transform: `scale(${scale})`, opacity: inP * out }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, direction: "ltr", background: stopped ? C.accent : `${C.deep}D9`, border: `3px solid ${C.accent}`, borderRadius: 999, padding: "14px 30px 14px 22px", boxShadow: stopped ? `0 0 70px ${C.glow}` : "0 20px 50px rgba(0,0,0,0.35)" }}>
        <div style={{ width: 54, height: 54, borderRadius: "50%", background: stopped ? C.primary : C.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {stopped ? (
            <svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" stroke={C.accent} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30" strokeDashoffset={30 * (1 - done)} /></svg>
          ) : (
            <svg width="34" height="34" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8" stroke={C.primary} strokeWidth="2.6" fill="none" /><line x1="12" y1="13" x2={12 + 5 * Math.sin(g / 4)} y2={13 - 5 * Math.cos(g / 4)} stroke={C.primary} strokeWidth="2.6" strokeLinecap="round" /><rect x="10" y="2" width="4" height="3" rx="1" fill={C.primary} /></svg>
          )}
        </div>
        <div style={{ fontFamily: theme.font, fontWeight: 900, fontSize: 46, color: stopped ? C.primary : C.white, fontVariantNumeric: "tabular-nums" }}>{fmtTime(cfg.startSeconds - elapsed)}</div>
        <Txt size={26} weight={600} color={stopped ? C.primary : C.dim}>{stopped ? cfg.doneLabel : cfg.label}</Txt>
      </div>
    </div>
  );
};
