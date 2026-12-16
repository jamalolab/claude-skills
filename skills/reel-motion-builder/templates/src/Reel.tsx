// EXAMPLE REEL: 18 reusable scene patterns built on a sample script.
// For every new project: keep helpers + layout primitives, rewrite scene windows, copy and visuals from the new script.
// Brand (colors, font, logo, name) comes only from ./brand.ts and ./fonts.ts.
import React from 'react';
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, spring, Easing } from 'remotion';
import './fonts';

export const FPS = 30;
export const END = 48.6;
import { BRAND } from './brand';
const TEAL = BRAND.primary, PURPLE = BRAND.secondary, NAVY = BRAND.ink, MUTED = BRAND.muted, GREY = '#6E6E78';
// al(hex, alpha) -> rgba string
const al = (h: string, a: number) => { const n = parseInt(h.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };

// ---------- animation helpers (t = absolute seconds) ----------
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const eo = (t: number, t0: number, d = 0.45) => Easing.out(Easing.cubic)(clamp((t - t0) / d));
const eio = (t: number, t0: number, d = 0.6) => Easing.inOut(Easing.cubic)(clamp((t - t0) / d));
const sp = (t: number, t0: number, damping = 12) => (t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping, stiffness: 170, mass: 0.7 } }));
const fadeOut = (t: number, t0: number, d = 0.2) => 1 - clamp((t - t0) / d);

type P = { t: number; at: number; children?: React.ReactNode; style?: React.CSSProperties };
const Pop: React.FC<P & { from?: number; damping?: number }> = ({ t, at, from = 0, damping = 12, children, style }) => {
  const s = sp(t, at, damping);
  return <div style={{ transform: `scale(${from + (1 - from) * s})`, opacity: clamp((t - at) / 0.12), ...style }}>{children}</div>;
};
const Up: React.FC<P & { dy?: number; d?: number }> = ({ t, at, dy = 50, d = 0.5, children, style }) => {
  const p = eo(t, at, d);
  return <div style={{ transform: `translateY(${(1 - p) * dy}px)`, opacity: p, ...style }}>{children}</div>;
};
const Side: React.FC<P & { dx: number }> = ({ t, at, dx, children, style }) => {
  const p = Easing.out(Easing.exp)(clamp((t - at) / 0.55));
  return <div style={{ transform: `translateX(${(1 - p) * dx}px)`, opacity: clamp((t - at) / 0.15), ...style }}>{children}</div>;
};

// ---------- layout primitives ----------
// Safe layout: logo y≈230, VISUAL zone y 340–1080, TEXT zone y 1120–1480, side margins 120.
const Vis: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: 'absolute', left: 120, right: 120, top: 340, height: 740, ...style }}>{children}</div>
);
const Txt: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: 'absolute', left: 90, right: 90, top: 1120, height: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...style }}>{children}</div>
);
const T: React.FC<{ s: number; w?: number; c?: string; children?: React.ReactNode }> = ({ s, w = 900, c = NAVY, children }) => (
  <div style={{ fontSize: s, fontWeight: w, color: c, lineHeight: 1.45, whiteSpace: 'nowrap', textAlign: 'center' }}>{children}</div>
);
const HL: React.FC<{ c?: 't' | 'p' | 'g'; children?: React.ReactNode }> = ({ c = 't', children }) => (
  <span style={{ display: 'inline-block', background: c === 't' ? TEAL : c === 'p' ? PURPLE : '#D3D3D9', color: c === 'p' ? '#fff' : NAVY, padding: '0 .28em', borderRadius: '.28em', lineHeight: 1.3 }}>{children}</span>
);
const card: React.CSSProperties = { background: '#fff', borderRadius: 44, boxShadow: `0 40px 90px ${al(NAVY,.10)}, 0 4px 14px ${al(NAVY,.06)}`, border: `2px solid ${al(NAVY,.06)}` };
const center: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center' };

const Scene: React.FC<{ t: number; a: number; b: number; children?: React.ReactNode }> = ({ t, a, b, children }) => {
  if (t < a || t >= b) return null;
  const p = eo(t, a, 0.28);
  const push = 1 + 0.025 * clamp((t - a) / (b - a));
  return <AbsoluteFill style={{ opacity: p, transform: `scale(${(1.05 - 0.05 * p) * push})` }}>{children}</AbsoluteFill>;
};

// ---------- icons ----------
const sv = (c: string, w = 1.8) => ({ fill: 'none', stroke: c, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });
const Laptop = ({ s = 48, c = NAVY }) => <svg width={s} height={s} viewBox="0 0 24 24" {...sv(c)}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M2 20h20" /></svg>;
const Building = ({ s = 48, c = '#fff' }) => <svg width={s} height={s} viewBox="0 0 24 24" {...sv(c)}><path d="M3 21h18" /><path d="M5 21V9l7-5 7 5v12" /><path d="M9 21v-6h6v6" /></svg>;
const Check = ({ s = 28, c = NAVY }) => <svg width={s} height={s} viewBox="0 0 24 24" {...sv(c, 2.8)}><path d="M5 12l5 5L20 7" /></svg>;
const User = ({ s = 48, c = '#fff' }) => <svg width={s} height={s} viewBox="0 0 24 24" {...sv(c, 1.9)}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>;
const Clock = ({ s = 40, c = NAVY }) => <svg width={s} height={s} viewBox="0 0 24 24" {...sv(c, 2.2)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
const Route = ({ s = 40, c = NAVY }) => <svg width={s} height={s} viewBox="0 0 24 24" {...sv(c, 2.2)}><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="6" r="2.5" /><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" /></svg>;
const Users = ({ s = 40, c = '#fff' }) => <svg width={s} height={s} viewBox="0 0 24 24" {...sv(c, 2.1)}><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20c0-3 3-5 6-5s6 2 6 5" /><path d="M15 15.5c3 0 6 1.5 6 4.5" /></svg>;
const Trophy = ({ s = 40, c = '#fff' }) => <svg width={s} height={s} viewBox="0 0 24 24" {...sv(c, 2.1)}><path d="M8 21h8" /><path d="M12 17v4" /><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M17 5h3v2a3 3 0 0 1-3 3" /><path d="M7 5H4v2a3 3 0 0 0 3 3" /></svg>;
const PinIco = ({ s = 36, c = PURPLE }) => <svg width={s} height={s} viewBox="0 0 24 24" {...sv(c, 2.2)}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;
const Send = ({ s = 40 }) => <svg width={s} height={s} viewBox="0 0 24 24" {...sv('#fff', 2.2)}><path d="M21 3L10 14" /><path d="M21 3l-7 18-4-7-7-4z" /></svg>;

const Live: React.FC<{ size?: number; dot?: number }> = ({ size = 56, dot = 1 }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.25, padding: `${size * 0.22}px ${size * 0.5}px`, borderRadius: size * 0.35, background: '#FF3B5C', color: '#fff', fontSize: size, fontWeight: 900, letterSpacing: 3, direction: 'ltr', lineHeight: 1, boxShadow: '0 20px 50px rgba(255,59,92,.4)' }}>
    <span style={{ width: size * 0.42, height: size * 0.42, borderRadius: '50%', background: '#fff', opacity: dot }} />LIVE
  </div>
);
const Chip: React.FC<{ icon: React.ReactNode; bg: string; children?: React.ReactNode }> = ({ icon, bg, children }) => (
  <div style={{ ...card, borderRadius: 32, display: 'flex', alignItems: 'center', gap: 20, padding: '18px 34px 18px 22px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>
    <span style={{ ...center, width: 70, height: 70, borderRadius: 20, background: bg }}>{icon}</span>{children}
  </div>
);

// ---------- background ----------
const Blob: React.FC<{ c: string; size: number; x: number; y: number; o: number }> = ({ c, size, x, y, o }) => (
  <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: o, background: `radial-gradient(closest-side, ${c} 0%, ${c}8C 45%, ${c}00 100%)` }} />
);
const Background: React.FC<{ t: number }> = ({ t }) => {
  const grey = t >= 6.25 && t < 11.88 ? eo(t, 6.25, 0.2) : 0;
  return (
    <AbsoluteFill style={{ background: '#fff' }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${al(NAVY,.07)} 2.6px, transparent 2.6px)`, backgroundSize: '48px 48px', backgroundPosition: `${(t * 2) % 48}px ${(t * 2) % 48}px` }} />
      <Blob c={`${TEAL}`} size={1300} x={1000 - 80 * Math.sin(t / 6)} y={120 + 90 * Math.sin(t / 5)} o={0.5} />
      <Blob c={`${PURPLE}`} size={1350} x={60 + 90 * Math.sin(t / 7)} y={1820 - 80 * Math.sin(t / 6)} o={0.48} />
      <AbsoluteFill style={{ background: '#F3F3F5', opacity: grey }}>
        <Blob c="#BDBDC4" size={1200} x={980} y={150} o={0.7} />
        <Blob c="#CFCFD6" size={1200} x={80} y={1800} o={0.7} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- the reel ----------
export const Reel: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const greyOn = t >= 6.25 && t < 11.88;
  const markHidden = (t >= 11.88 && t < 13.25) || t >= 46.5;
  const flash = t >= 11.88 ? 0.9 * (1 - clamp((t - 11.88) / 0.35)) : 0;

  return (
    <AbsoluteFill style={{ fontFamily: BRAND.font, direction: 'rtl', color: NAVY, overflow: 'hidden' }}>
      <Audio src={staticFile('mix.wav')} />
      <Background t={t} />

      {/* top brand mark */}
      <Img src={staticFile(BRAND.mark)} style={{ position: 'absolute', top: 210, left: 490, width: 100, filter: greyOn ? 'grayscale(1)' : 'none', opacity: markHidden ? 0 : greyOn ? 0.5 : 1 }} />

      {/* S1 — لحظة! */}
      <Scene t={t} a={0} b={0.98}>
        <Vis>
          <div style={{ position: 'absolute', left: 420 - 260, top: 370 - 260, width: 520, height: 520 }}>
            {[0, 1].map((i) => { const p = eo(t, 0.05 + i * 0.12, 0.85); return <div key={i} style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `4px solid ${i ? `${al(PURPLE,.6)}` : `${al(TEAL,.7)}`}`, transform: `scale(${0.5 + 0.8 * p})`, opacity: 1 - p }} />; })}
            <Pop t={t} at={0} from={1.8} damping={10} style={{ position: 'absolute', left: 110, top: 110, width: 300, height: 300, borderRadius: '50%', background: PURPLE, boxShadow: `0 0 0 26px ${al(PURPLE,.16)}, 0 50px 110px ${al(PURPLE,.45)}`, ...center, gap: 40 }}>
              <div style={{ width: 40, height: 124, borderRadius: 14, background: '#fff' }} /><div style={{ width: 40, height: 124, borderRadius: 14, background: '#fff' }} />
            </Pop>
          </div>
        </Vis>
        <Txt>
          <Pop t={t} at={0.14} from={1.5} damping={14} style={{ transform: undefined }}>
            <div style={{ transform: `translateX(${t > 0.3 && t < 0.55 ? Math.sin(t * 160) * 10 : 0}px)` }}><T s={200}>لحظة<span style={{ color: PURPLE }}>!</span></T></div>
          </Pop>
        </Txt>
      </Scene>

      {/* S2 — أونلاين أو حضوري */}
      <Scene t={t} a={0.98} b={4.4}>
        <Vis>
          <Side t={t} at={3.0} dx={500} style={{ position: 'absolute', top: 30, left: 0, right: 0 }}>
            <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 40, padding: '40px 50px', transform: 'rotate(-2deg)' }}>
              <div style={{ ...center, width: 150, height: 150, borderRadius: 44, background: TEAL, flexShrink: 0 }}><Laptop s={86} /></div>
              <div><T s={84}>أونلاين</T><div style={{ fontSize: 32, fontWeight: 600, color: '#6B6585' }}>من أي مكان</div></div>
            </div>
          </Side>
          <Pop t={t} at={3.45} style={{ position: 'absolute', top: 300, left: 420 - 85, width: 170, height: 170, borderRadius: '50%', background: NAVY, color: '#fff', ...center, fontSize: 56, fontWeight: 900, zIndex: 2, boxShadow: `0 0 0 18px #fff, 0 30px 60px ${al(NAVY,.25)}` }}>VS</Pop>
          <Side t={t} at={3.82} dx={-500} style={{ position: 'absolute', top: 440, left: 0, right: 0 }}>
            <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 40, padding: '40px 50px', transform: 'rotate(2deg)' }}>
              <div style={{ ...center, width: 150, height: 150, borderRadius: 44, background: PURPLE, flexShrink: 0 }}><Building s={86} /></div>
              <div><T s={84}>حضوري</T><div style={{ fontSize: 32, fontWeight: 600, color: '#6B6585' }}>بالقاعة</div></div>
            </div>
          </Side>
        </Vis>
        <Txt>
          <Up t={t} at={1.0}><T s={56} w={700} c={MUTED}>قبل ما تختار تدريبك الجاي..</T></Up>
          <div style={{ display: 'flex', gap: 22, alignItems: 'center', fontSize: 84, fontWeight: 900, lineHeight: 1.45 }}>
            <Pop t={t} at={3.1}><HL c="t">أونلاين</HL></Pop>
            <Pop t={t} at={3.5}><span>أو</span></Pop>
            <Pop t={t} at={3.88}><HL c="p">حضوري؟</HL></Pop>
          </div>
        </Txt>
      </Scene>

      {/* S3 — لازم تعرف هاد الفرق */}
      <Scene t={t} a={4.4} b={6.25}>
        <Vis>
          {[{ x: 0, rot: 6, bg: TEAL, ico: <Laptop s={56} />, l: 'أونلاين', at: 4.42 }, { x: 600, rot: -6, bg: PURPLE, ico: <Building s={56} />, l: 'حضوري', at: 4.48 }].map((c, i) => (
            <Pop key={i} t={t} at={c.at} from={0.5} style={{ position: 'absolute', top: 250, [i ? 'left' : 'right']: 0, width: 240 }}>
              <div style={{ ...card, transform: `rotate(${c.rot}deg)`, padding: '36px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                <div style={{ ...center, width: 100, height: 100, borderRadius: 30, background: c.bg }}>{c.ico}</div>
                <div style={{ fontSize: 40, fontWeight: 800 }}>{c.l}</div>
              </div>
            </Pop>
          ))}
          <div style={{ position: 'absolute', left: 420 - 170, top: 160, width: 340, height: 340, borderRadius: '50%', border: `4px dashed ${al(PURPLE,.5)}`, transform: `rotate(${(t - 4.4) * 90}deg)`, opacity: clamp((t - 4.45) / 0.2) }} />
          <Pop t={t} at={4.5} damping={8} style={{ position: 'absolute', left: 420 - 140, top: 190, width: 280, height: 280, borderRadius: '50%', background: PURPLE, color: '#fff', ...center, fontSize: 190, fontWeight: 900, lineHeight: 1, boxShadow: `0 0 0 26px ${al(PURPLE,.15)}, 0 0 130px ${al(PURPLE,.6)}` }}>
            <span style={{ transform: `rotate(${t > 5 && t < 5.6 ? Math.sin((t - 5) * 30) * 10 : 0}deg)` }}>؟</span>
          </Pop>
        </Vis>
        <Txt>
          <Up t={t} at={4.55}><T s={70}>لازم تعرف</T></Up>
          <Up t={t} at={5.2}>
            <T s={110}>هاد <span style={{ position: 'relative', display: 'inline-block', padding: '0 .28em' }}>
              <span style={{ position: 'absolute', inset: '.12em 0', background: TEAL, borderRadius: '.28em', zIndex: -1, transform: `scaleX(${eo(t, 5.45, 0.35)})`, transformOrigin: 'right' }} />الفرق</span>!</T>
          </Up>
        </Txt>
      </Scene>

      {/* S4 — فيديوهات مسجّلة (grey) */}
      <Scene t={t} a={6.25} b={9.4}>
        <Vis>
          <Up t={t} at={6.8} dy={120} d={0.6} style={{ position: 'absolute', top: 30, left: 0, right: 0 }}>
            <div style={{ ...card, padding: 22, boxShadow: '0 40px 90px rgba(0,0,0,.08)' }}>
              <div style={{ position: 'relative', height: 446, borderRadius: 28, overflow: 'hidden', background: '#D9D9DE', ...center }}>
                <Img src={staticFile('trainer.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(.85) brightness(1.05) blur(2px)', opacity: 0.75 }} />
                <div style={{ position: 'absolute', top: 22, right: 22, display: 'flex', alignItems: 'center', gap: 10, padding: '6px 20px', borderRadius: 99, background: GREY, color: '#fff', fontSize: 28, fontWeight: 700 }}><span style={{ width: 12, height: 12, borderRadius: '50%', background: '#fff' }} />مسجّل</div>
                <div style={{ position: 'absolute', top: 22, left: 22, padding: '4px 16px', borderRadius: 12, background: 'rgba(0,0,0,.4)', color: '#fff', fontSize: 26, fontWeight: 700 }}>2023</div>
                <div style={{ position: 'relative', ...center, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,.85)' }}><svg width="56" height="56" viewBox="0 0 24 24" fill={GREY}><path d="M8 5v14l11-7z" /></svg></div>
              </div>
              <div style={{ marginTop: 26, height: 14, borderRadius: 99, background: '#E6E6EA', direction: 'ltr' }}><div style={{ width: `${10 + 3 * clamp((t - 6.9) / 2.5)}%`, height: '100%', borderRadius: 99, background: '#8E8E98' }} /></div>
              <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 600, color: '#8E8E98', direction: 'ltr' }}><span>04:12 / 1:58:40</span><span>1x</span></div>
            </div>
          </Up>
        </Vis>
        <Txt>
          <Up t={t} at={6.4}><T s={50} w={700} c={GREY}>أغلب الناس بتفكر الأونلاين..</T></Up>
          <Up t={t} at={8.3} dy={30}><T s={48} w={700} c={GREY}>يعني</T></Up>
          <Pop t={t} at={8.42} from={0.8}><T s={92} c="#2B2B33">فيديوهات <HL c="g">مسجّلة</HL></T></Pop>
        </Txt>
      </Scene>

      {/* S5 — ومملّة */}
      <Scene t={t} a={9.4} b={10.45}>
        <Vis>
          <div style={{ position: 'absolute', left: 420 - 210, top: 120, width: 420, height: 420 }}>
            <svg width="420" height="420" viewBox="0 0 260 260" style={{ transform: `rotate(${(t - 9.4) * 180}deg)` }}><circle cx="130" cy="130" r="110" fill="none" stroke="#E2E2E7" strokeWidth="18" /><path d="M130 20 A110 110 0 0 1 228 80" fill="none" stroke="#8E8E98" strokeWidth="18" strokeLinecap="round" /></svg>
            <div style={{ position: 'absolute', inset: 0, ...center, fontSize: 80, fontWeight: 800, color: '#8E8E98' }}>3%</div>
            {[0, 1, 2].map((i) => { const p = clamp((t - 9.45 - i * 0.15) / 0.9); return <div key={i} style={{ position: 'absolute', top: -20 - i * 70 - p * 50, left: 330 + i * 40, fontSize: 84 - i * 18, fontWeight: 900, color: '#A6A6AF', opacity: Math.min(1, p * 3), direction: 'ltr' }}>z</div>; })}
          </div>
          <div style={{ position: 'absolute', top: 640, left: 140, right: 140, height: 16, borderRadius: 99, background: '#E2E2E7', direction: 'ltr' }}><div style={{ width: `${3 + clamp((t - 9.4) / 1)}%`, height: '100%', borderRadius: 99, background: '#8E8E98' }} /></div>
        </Vis>
        <Txt>
          <Pop t={t} at={9.45} from={1.25} damping={9}><T s={160} c="#4A4A55">ومملّة..</T></Pop>
        </Txt>
      </Scene>

      {/* S6 — وعم تدرس لحالك */}
      <Scene t={t} a={10.45} b={11.88}>
        <Vis>
          <div style={{ position: 'absolute', left: 420 - 291, top: 20, display: 'grid', gridTemplateColumns: 'repeat(3, 170px)', gap: 36 }}>
            {Array.from({ length: 9 }).map((_, i) => i === 4 ? (
              <Pop key={i} t={t} at={10.6} style={{ width: 170, height: 170, borderRadius: '50%', background: '#5A5A66', ...center, boxShadow: '0 24px 60px rgba(0,0,0,.18)' }}><User s={84} /></Pop>
            ) : (
              <div key={i} style={{ width: 170, height: 170, borderRadius: '50%', border: '4px dashed #CFCFD6', opacity: 0.7 * eo(t, 10.47 + i * 0.04, 0.35), transform: `scale(${0.6 + 0.4 * eo(t, 10.47 + i * 0.04, 0.35)})` }} />
            ))}
          </div>
          <Pop t={t} at={11.0} style={{ position: 'absolute', top: 660, left: 0, right: 0, ...center }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 32px', borderRadius: 99, background: '#fff', border: '2px solid #E2E2E7', fontSize: 36, fontWeight: 700, color: GREY }}>مشاهد واحد بس</div>
          </Pop>
        </Vis>
        <Txt>
          <Up t={t} at={10.6}><T s={92} c="#3A3A44">وعم تدرس <HL c="g">لحالك</HL></T></Up>
        </Txt>
        <AbsoluteFill style={{ boxShadow: 'inset 0 0 360px 120px rgba(40,40,50,.28)', opacity: clamp((t - 10.5) / 1.2) }} />
      </Scene>

      {/* S7 — brand reveal */}
      <Scene t={t} a={11.88} b={13.25}>
        <Vis>
          {[{ s: 860, c: `${al(PURPLE,.25)}` }, { s: 660, c: `${al(TEAL,.4)}` }].map((r, i) => { const p = Easing.out(Easing.exp)(clamp((t - 11.9 - i * 0.08) / 0.7)); return <div key={i} style={{ position: 'absolute', left: 420 - r.s / 2, top: 370 - r.s / 2, width: r.s, height: r.s, borderRadius: '50%', border: `4px solid ${r.c}`, transform: `scale(${0.3 + 0.7 * p})`, opacity: p }} />; })}
          <Pop t={t} at={11.92} from={0.4} style={{ position: 'absolute', left: 420 - 240, top: 370 - 240, width: 480, height: 480, borderRadius: '50%', background: '#fff', boxShadow: `0 50px 130px ${al(PURPLE,.32)}` }} />
          <div style={{ position: 'absolute', left: 420 - 200, top: 370 - 105, width: 400, opacity: clamp((t - 12.25) / 0.2), filter: `blur(${(1 - eo(t, 12.25, 0.4)) * 14}px)`, transform: `scale(${0.4 + 0.6 * sp(t, 12.25, 11)})` }}>
            <Img src={staticFile(BRAND.logo)} style={{ width: 400 }} />
          </div>
        </Vis>
        <Txt>
          <Up t={t} at={11.95} dy={40} d={0.35}><T s={84}>بس عنا بـ</T></Up>
          <div style={{ display: 'flex', gap: 18, marginTop: 10 }}>
            {[TEAL, PURPLE, NAVY].map((c, i) => <div key={i} style={{ width: 80, height: 14, borderRadius: 99, background: c, transform: `scaleX(${eo(t, 12.55 + i * 0.07, 0.35)})` }} />)}
          </div>
        </Txt>
      </Scene>

      {/* S8 — الأونلاين.. لايف! */}
      <Scene t={t} a={13.25} b={14.6}>
        <Vis>
          {[[-340, -220, -60], [360, -260, 80], [380, 300, -40], [-360, 320, 120]].map(([x, y, r], i) => { const p = eo(t, 13.27, 0.8); return <div key={i} style={{ position: 'absolute', left: 380, top: 330, width: 90 - i * 12, height: 60 - i * 8, borderRadius: 10, background: '#D9D9DE', transform: `translate(${x * p}px, ${y * p}px) rotate(${r * p}deg)`, opacity: 1 - p }} />; })}
          <Up t={t} at={13.28} dy={120} style={{ position: 'absolute', top: 60, left: 0, right: 0 }}>
            <div style={{ ...card, padding: 22, boxShadow: `0 40px 90px ${al(NAVY,.14)}` }}>
              <div style={{ position: 'relative', height: 446, borderRadius: 28, overflow: 'hidden', background: NAVY }}>
                <Img src={staticFile('trainer.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.15 - 0.15 * clamp((t - 13.28) / 1.3)})` }} />
                <div style={{ position: 'absolute', bottom: 22, right: 22, padding: '6px 20px', borderRadius: 14, background: `${al(NAVY,.6)}`, color: '#fff', fontSize: 28, fontWeight: 700 }}>المدرب</div>
              </div>
              <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 16, fontSize: 32, fontWeight: 700, color: MUTED }}><span style={{ width: 16, height: 16, borderRadius: '50%', background: TEAL, boxShadow: `0 0 0 8px ${al(TEAL,.22)}` }} />جلسة مباشرة · هلّق</div>
            </div>
          </Up>
          <div style={{ position: 'absolute', top: 10, left: 10, transform: `rotate(-8deg) scale(${t < 13.75 ? 2.6 : 2.6 - 1.6 * Easing.in(Easing.poly(4))(clamp((t - 13.75) / 0.3))})`, opacity: clamp((t - 13.75) / 0.15), transformOrigin: 'left top' }}>
            <Live size={70} dot={t > 14.1 ? 0.35 + 0.65 * Math.abs(Math.cos((t - 14.1) * 6)) : 1} />
          </div>
        </Vis>
        <Txt>
          <Up t={t} at={13.4} dy={30}><T s={60} w={800} c={MUTED}>الأونلاين..</T></Up>
          <Pop t={t} at={14.0} from={1.4} damping={14}><T s={150}><HL c="p">لايف!</HL></T></Pop>
        </Txt>
      </Scene>

      {/* S9 — المدرب معك خطوة بخطوة */}
      <Scene t={t} a={14.6} b={16.7}>
        <Vis>
          <Up t={t} at={14.65} dy={-50} style={{ position: 'absolute', top: 0, left: 100, right: 100 }}>
            <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 28, padding: '24px 34px' }}>
              <div style={{ width: 120, height: 120, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, border: `5px solid ${PURPLE}` }}><Img src={staticFile('trainer.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '30% 25%' }} /></div>
              <div><T s={52}>المدرب معك</T><div style={{ fontSize: 30, fontWeight: 600, color: '#6B6585' }}>متصل الآن · بنفس الجلسة</div></div>
            </div>
          </Up>
          <div style={{ position: 'absolute', bottom: 20, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 22, height: 460 }}>
            {[180, 270, 360, 450].map((h, i) => {
              const s = sp(t, 15.2 + i * 0.32, 13);
              const last = i === 3;
              return <div key={i} style={{ width: 150, height: h, borderRadius: '30px 30px 0 0', transformOrigin: 'bottom', transform: `scaleY(${s})`, background: last ? 'transparent' : i === 2 ? PURPLE : TEAL, border: last ? `4px dashed ${al(NAVY,.25)}` : 'none', borderBottom: 'none', color: last ? `${al(NAVY,.3)}` : i === 2 ? '#fff' : NAVY, fontSize: 52, fontWeight: 900, display: 'flex', justifyContent: 'center', paddingTop: 20, boxSizing: 'border-box' }}>{i + 1}</div>;
            })}
          </div>
          <div style={{ position: 'absolute', bottom: 14, left: 60, right: 60, height: 6, borderRadius: 6, background: NAVY, transform: `scaleX(${eo(t, 14.7, 0.4)})` }} />
        </Vis>
        <Txt>
          <Pop t={t} at={15.3} from={0.7}><T s={110}>خطوة <HL c="t">بخطوة</HL></T></Pop>
        </Txt>
      </Scene>

      {/* S10 — بتسأل.. بتطبّق عملي */}
      <Scene t={t} a={16.7} b={18.6}>
        <Vis>
          <Side t={t} at={16.75} dx={400} style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
            <div style={{ ...card, padding: 36, display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 12, padding: '8px 26px 8px 16px', borderRadius: 99, background: `${al(TEAL,.18)}`, fontSize: 34, fontWeight: 800 }}><Check s={34} />بتسأل</div>
              <Pop t={t} at={16.95} from={0.4} style={{ alignSelf: 'flex-start', padding: '18px 30px', borderRadius: '34px 34px 34px 10px', background: TEAL, fontSize: 36, fontWeight: 700 }}>ليش الكود ما عم يشتغل؟</Pop>
              <Pop t={t} at={17.15} from={0.4} style={{ alignSelf: 'flex-end', display: 'flex', gap: 12, padding: '24px 30px', borderRadius: '34px 34px 10px 34px', background: '#F1EEFE' }}>
                {[0, 1, 2].map((i) => <span key={i} style={{ width: 18, height: 18, borderRadius: '50%', background: PURPLE, transform: `translateY(${-10 * Math.max(0, Math.sin((t - 17.2) * 14 - i))}px)` }} />)}
              </Pop>
            </div>
          </Side>
          <Side t={t} at={17.5} dx={-400} style={{ position: 'absolute', top: 400, left: 0, right: 0 }}>
            <div style={{ borderRadius: 44, background: NAVY, padding: 36, boxShadow: `0 50px 110px ${al(NAVY,.3)}`, display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 26px 8px 16px', borderRadius: 99, background: PURPLE, color: '#fff', fontSize: 34, fontWeight: 800 }}><Check s={34} c="#fff" />بتطبّق عملي</div>
                <div style={{ display: 'flex', gap: 10, direction: 'ltr' }}>{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <span key={c} style={{ width: 20, height: 20, borderRadius: '50%', background: c }} />)}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18, direction: 'ltr' }}>
                {[[[110, PURPLE], [260, TEAL]], [[160, 'rgba(255,255,255,.35)'], [210, TEAL]], [[300, 'rgba(255,255,255,.35)']], [[70, PURPLE]]].map((row, i) => (
                  <div key={i} style={{ display: 'flex', gap: 14, paddingLeft: i === 1 || i === 2 ? 44 : 0, clipPath: `inset(0 ${100 - 100 * clamp((t - 17.7 - i * 0.15) / 0.3)}% 0 0)`, alignItems: 'center' }}>
                    {(row as any[]).map(([w, c], j) => <div key={j} style={{ width: w, height: 18, borderRadius: 9, background: c }} />)}
                    {i === 3 && <div style={{ width: 5, height: 38, background: TEAL, opacity: Math.round((t * 3) % 1) }} />}
                  </div>
                ))}
              </div>
            </div>
          </Side>
        </Vis>
        <Txt>
          <Up t={t} at={16.85} dy={30}><T s={90}>بتسأل..</T></Up>
          <Up t={t} at={17.6} dy={30}><T s={90}>بتطبّق <HL c="p">عملي</HL></T></Up>
        </Txt>
      </Scene>

      {/* S11 — فيدباك فوري */}
      <Scene t={t} a={18.6} b={20.45}>
        <Vis>
          <Up t={t} at={18.62} dy={300} d={0.6} style={{ position: 'absolute', top: 170, left: 420 - 230, width: 460, height: 570 }}>
            <div style={{ width: 460, height: 570, borderRadius: 80, background: '#F6F4FF', border: `18px solid ${NAVY}`, boxSizing: 'border-box', boxShadow: `0 60px 130px ${al(NAVY,.25)}`, overflow: 'hidden' }}>
              <div style={{ width: 150, height: 38, margin: '16px auto 0', borderRadius: 99, background: NAVY }} />
              <div style={{ margin: '70px 26px 0', display: 'flex', flexDirection: 'column', gap: 18 }}>
                {['خطوة بخطوة', 'بتسأل', 'بتطبّق عملي', 'فيدباك فوري'].map((l, i) => {
                  const p = eo(t, 18.85 + i * 0.12, 0.3); const hot = i === 3;
                  return <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '18px 22px', borderRadius: 26, background: hot ? PURPLE : '#fff', color: hot ? '#fff' : NAVY, border: `2px solid ${al(NAVY,.08)}`, fontSize: 32, fontWeight: 800, opacity: p, transform: `translateX(${(1 - p) * 60}px)` }}>
                    <span style={{ ...center, width: 48, height: 48, borderRadius: '50%', background: hot ? '#fff' : TEAL, flexShrink: 0 }}><Check s={28} c={hot ? PURPLE : NAVY} /></span>{l}</div>;
                })}
              </div>
            </div>
          </Up>
          <div style={{ position: 'absolute', top: 0, left: 20, right: 20, transform: `translateY(${(1 - sp(t, 19.3, 13)) * -260}px)`, opacity: clamp((t - 19.3) / 0.15) }}>
            <div style={{ ...card, borderRadius: 38, display: 'flex', alignItems: 'center', gap: 24, padding: '26px 30px', boxShadow: `0 40px 90px ${al(NAVY,.2)}` }}>
              <div style={{ ...center, width: 90, height: 90, borderRadius: 24, background: NAVY, flexShrink: 0 }}><Img src={staticFile(BRAND.mark)} style={{ width: 56 }} /></div>
              <div style={{ flexGrow: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 700, color: '#6B6585' }}><span>{BRAND.name}</span><span>الآن</span></div>
                <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.4 }}>فيدباك جديد من المدرب على مشروعك</div>
              </div>
            </div>
          </div>
        </Vis>
        <Txt>
          <Pop t={t} at={19.35} from={0.7}><T s={110}>فيدباك <HL c="t">فوري</HL></T></Pop>
          <Up t={t} at={19.8} dy={20}><T s={60} w={800} c={MUTED}>على شغلك</T></Up>
        </Txt>
      </Scene>

      {/* S12 — نفس.. نفس.. ونفس */}
      <Scene t={t} a={20.45} b={24.35}>
        <Vis>
          <Up t={t} at={20.48} dy={80} style={{ position: 'absolute', inset: 0 }}>
            <div style={{ ...card, padding: '22px 34px 4px' }}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 120, paddingBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 38, fontWeight: 900 }}><span style={{ ...center, width: 66, height: 66, borderRadius: 20, background: TEAL }}><Laptop s={40} /></span>أونلاين</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 38, fontWeight: 900 }}><span style={{ ...center, width: 66, height: 66, borderRadius: 20, background: PURPLE }}><Building s={40} /></span>حضوري</div>
              </div>
              {[['نفس المحتوى', 20.59], ['نفس المدرب', 21.68], ['نفس التطبيق العملي', 22.83]].map(([l, at]: any, i) => {
                const on = clamp((t - at) / 0.2); const sd = eo(t, at + 0.05, 0.3);
                return <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '16px 0', borderTop: `2px solid ${al(NAVY,.08)}`, opacity: 0.15 + 0.85 * on }}>
                  <div style={{ fontSize: 38, fontWeight: 900, lineHeight: 1.3 }}>{l}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
                    <div style={{ ...center, width: 240, height: 66, borderRadius: 22, background: `${al(TEAL,.2)}`, transform: `translateX(${(1 - sd) * 60}px)`, opacity: sd }}><Check s={40} /></div>
                    <Pop t={t} at={at + 0.25} from={2} damping={14} style={{ ...center, width: 84, height: 84, borderRadius: '50%', background: NAVY, color: '#fff', fontSize: 56, fontWeight: 900, boxShadow: `0 0 0 10px ${al(TEAL,.25)}, 0 0 50px ${al(TEAL,.55)}` }}>=</Pop>
                    <div style={{ ...center, width: 240, height: 66, borderRadius: 22, background: `${al(PURPLE,.2)}`, transform: `translateX(${(sd - 1) * 60}px)`, opacity: sd }}><Check s={40} /></div>
                  </div>
                </div>;
              })}
            </div>
          </Up>
        </Vis>
        <Txt>
          <div style={{ display: 'flex', gap: 18, fontSize: 78, fontWeight: 900, lineHeight: 1.45 }}>
            <Pop t={t} at={20.59} from={0.5}><span>نفس..</span></Pop>
            <Pop t={t} at={21.68} from={0.5}><span>نفس..</span></Pop>
            <Pop t={t} at={22.83} from={0.5}><HL c="t">ونفس</HL></Pop>
          </div>
          <Pop t={t} at={23.5} style={{ marginTop: 14 }}><div style={{ padding: '14px 40px', borderRadius: 99, background: NAVY, color: '#fff', fontSize: 42, fontWeight: 800 }}>نفس القيمة بالضبط</div></Pop>
        </Txt>
      </Scene>

      {/* S13 — من مكانك */}
      <Scene t={t} a={24.35} b={26.3}>
        <Vis>
          <div style={{ position: 'absolute', top: 40, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
            <Pop t={t} at={24.4} from={0.6} style={{ ...center, width: 150, height: 150, borderRadius: 44, border: `4px dashed ${al(NAVY,.25)}`, opacity: 0.55 }}><Building s={80} c={NAVY} /></Pop>
            <svg width="90" height="40" viewBox="0 0 56 24" {...sv(PURPLE, 3)} style={{ opacity: clamp((t - 24.65) / 0.3), transform: `translateX(${(1 - eo(t, 24.65, 0.3)) * 40}px)` }}><path d="M54 12H4" /><path d="M14 2L4 12l10 10" /></svg>
            <div style={{ position: 'relative' }}>
              <Pop t={t} at={24.85} from={0.3} damping={9} style={{ width: 470, height: 470, borderRadius: 70, overflow: 'hidden', background: '#fff', border: `6px solid ${TEAL}`, boxShadow: `0 50px 110px ${al(TEAL,.35)}` }}>
                <Img src={staticFile('home.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </Pop>
              <Pop t={t} at={25.15} from={1.8} damping={14} style={{ position: 'absolute', top: -30, right: -20 }}><Live size={40} /></Pop>
            </div>
          </div>
          <Pop t={t} at={25.3} style={{ position: 'absolute', top: 600, left: 0, right: 0, ...center }}>
            <div style={{ ...card, borderRadius: 99, display: 'flex', alignItems: 'center', gap: 14, padding: '14px 34px', fontSize: 36, fontWeight: 800 }}><PinIco />من البيت، من الشغل، من أي مدينة</div>
          </Pop>
        </Vis>
        <Txt>
          <Up t={t} at={24.5} dy={20}><T s={64} w={800} c={MUTED}>بس إنت عم تحضر</T></Up>
          <Pop t={t} at={25.4} from={0.7}><T s={128}>من <HL c="p">مكانك!</HL></T></Pop>
        </Txt>
      </Scene>

      {/* S14–S16 — the fork road */}
      <Scene t={t} a={26.3} b={37.25}>
        {(() => {
          const trunk = 'M420 700 L420 520';
          const right = 'M420 700 L420 520 Q420 420 560 300 L700 150';
          const left = 'M420 700 L420 520 Q420 420 280 300 L140 150';
          const d1 = eio(t, 26.3, 0.55), d2 = eio(t, 26.45, 0.5);
          const teal = t < 31.95 ? eio(t, 27.9, 0.7) : 1 - clamp((t - 31.95) / 0.3);
          const purp = eio(t, 32.1, 0.7);
          const dimL = t >= 27.9 && t < 32.0 ? 1 - 0.65 * clamp((t - 27.9) / 0.3) : 1;
          const dimR = t >= 32.05 ? 1 - 0.65 * clamp((t - 32.05) / 0.3) : 1;
          const tagR = t < 30.35 ? 1 : 0; const liveR = t >= 30.35 && t < 32.0;
          const tagL = t < 35.7 ? 1 : 0;
          return <>
            <Vis>
              <svg width="840" height="760" viewBox="0 0 840 760" style={{ position: 'absolute', top: 0, left: 0, overflow: 'visible' }}>
                <path d={right} pathLength={1} fill="none" stroke="#EDEBF5" strokeWidth={96} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - d1} opacity={dimR} />
                <path d={left} pathLength={1} fill="none" stroke="#EDEBF5" strokeWidth={96} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - d2} opacity={dimL} />
                <path d={right} pathLength={1} fill="none" stroke={TEAL} strokeWidth={96} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - teal} opacity={teal > 0 ? 1 : 0} />
                <path d={left} pathLength={1} fill="none" stroke={PURPLE} strokeWidth={96} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - purp} opacity={purp > 0 ? 1 : 0} />
                <path d={right} fill="none" stroke={NAVY} strokeWidth={6} strokeDasharray="26 22" strokeLinecap="round" opacity={0.45 * clamp((t - 26.8) / 0.3) * dimR} />
                <path d={left} fill="none" stroke={NAVY} strokeWidth={6} strokeDasharray="26 22" strokeLinecap="round" opacity={0.45 * clamp((t - 26.8) / 0.3) * dimL} />
              </svg>
              {/* right end: online */}
              <Pop t={t} at={26.7} style={{ position: 'absolute', top: 30, left: 700 - 150, width: 300, ...center, opacity: dimR * tagR * clamp((t - 26.7) / 0.12) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 26px', borderRadius: 99, background: TEAL, fontSize: 36, fontWeight: 900, whiteSpace: 'nowrap' }}><Laptop s={36} />لايف أونلاين</div>
              </Pop>
              {liveR && <Pop t={t} at={30.35} from={2.2} damping={13} style={{ position: 'absolute', top: 20, left: 700 - 150, width: 300, ...center }}><Live size={52} /></Pop>}
              {/* left end: in person */}
              <Pop t={t} at={26.8} style={{ position: 'absolute', top: 30, left: 140 - 150, width: 300, ...center, opacity: dimL * tagL * clamp((t - 26.8) / 0.12) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 26px', borderRadius: 99, background: PURPLE, color: '#fff', fontSize: 36, fontWeight: 900, whiteSpace: 'nowrap' }}><Building s={36} />حضوري</div>
              </Pop>
              {t >= 35.7 && <div style={{ position: 'absolute', top: -60, left: 140 - 100, width: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${(1 - sp(t, 35.7, 8)) * -260}px)` }}>
                <div style={{ padding: '8px 30px', borderRadius: 20, background: NAVY, color: '#fff', fontSize: 40, fontWeight: 900, marginBottom: 8 }}>[المدينة]</div>
                <svg width="90" height="112" viewBox="0 0 24 30"><path d="M12 29s-10-9-10-17a10 10 0 0 1 20 0c0 8-10 17-10 17z" fill={NAVY} /><circle cx="12" cy="12" r="4" fill={TEAL} /></svg>
              </div>}
            </Vis>
            <Txt>
              {t < 27.85 && <div style={{ opacity: fadeOut(t, 27.65), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Up t={t} at={26.45} dy={20}><T s={60} w={800} c={MUTED}>طيب..</T></Up>
                <Pop t={t} at={26.88} from={0.6}><T s={120}>شو أختار<span style={{ color: PURPLE }}>؟</span></T></Pop>
              </div>}
              {t >= 27.9 && t < 30.3 && <div style={{ opacity: fadeOut(t, 30.1, 0.15), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, paddingTop: 10 }}>
                <Side t={t} at={27.95} dx={-300}><Chip icon={<Clock />} bg={TEAL}>وقتك ضيّق؟</Chip></Side>
                <Side t={t} at={29.0} dx={-300}><Chip icon={<Route />} bg={TEAL}>المسافة بعيدة؟</Chip></Side>
              </div>}
              {t >= 30.2 && t < 32.0 && <div style={{ opacity: fadeOut(t, 31.85, 0.15), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Up t={t} at={30.2} dy={30}><T s={60} w={800} c={MUTED}>الـ لايف أونلاين</T></Up>
                <Pop t={t} at={30.3} from={0.7}><T s={116}>صُمّم <HL c="t">إلك</HL></T></Pop>
              </div>}
              {t >= 32.1 && t < 35.15 && <div style={{ opacity: fadeOut(t, 35.0, 0.15), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, paddingTop: 10 }}>
                <Side t={t} at={32.2} dx={300}><Chip icon={<Users />} bg={PURPLE}>جو القاعة؟</Chip></Side>
                <Side t={t} at={33.65} dx={300}><Chip icon={<Trophy />} bg={PURPLE}>المنافسة بتحفّزك؟</Chip></Side>
              </div>}
              {t >= 35.1 && <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Up t={t} at={35.1} dy={30}><T s={60} w={800} c={MUTED}>فمكانك معنا</T></Up>
                <Up t={t} at={35.3} dy={30}><T s={100}>بالحضوري <span style={{ display: 'inline-block', transform: `scale(${t < 36.2 ? 1 : 1 + 0.5 * (1 - sp(t, 36.2, 12))})` }}><HL c="p">[المدينة]</HL></span></T></Up>
              </div>}
            </Txt>
          </>;
        })()}
      </Scene>

      {/* S17 — the quote */}
      <Scene t={t} a={37.25} b={40.6}>
        <div style={{ position: 'absolute', top: 470, left: 0, right: 0, ...center }}>
          <svg width="220" height="150" viewBox="0 0 120 80" {...sv(NAVY, 3)} style={{ overflow: 'visible' }}>
            <path d="M60 10v62" /><path d="M40 72h40" />
            <g style={{ transformOrigin: '60px 22px', transform: `rotate(${-12 * (1 - sp(t, 37.3, 5))}deg)` }}><path d="M14 22h92" /><path d="M14 22L2 48h24z" /><path d="M106 22l-12 26h24z" /></g>
            <circle cx="60" cy="10" r="4" fill={NAVY} />
          </svg>
        </div>
        <div style={{ position: 'absolute', top: 760, left: 90, right: 90, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
          <div style={{ opacity: eo(t, 37.45, 0.6), transform: `translateY(${(1 - eo(t, 37.45, 0.6)) * 30}px)`, filter: `blur(${(1 - eo(t, 37.45, 0.6)) * 8}px)` }}>
            <T s={76}>الاختلاف بس بـ<span style={{ position: 'relative', display: 'inline-block' }}>مكانك<span style={{ position: 'absolute', left: 0, right: 0, bottom: 6, height: 14, borderRadius: 7, background: TEAL, zIndex: -1, transform: `scaleX(${eo(t, 38.3, 0.4)})`, transformOrigin: 'right' }} /></span>..</T>
          </div>
          <div style={{ opacity: eo(t, 39.14, 0.6), transform: `translateY(${(1 - eo(t, 39.14, 0.6)) * 30}px)`, filter: `blur(${(1 - eo(t, 39.14, 0.6)) * 8}px)` }}>
            <T s={76}>مو بـ<span style={{ color: PURPLE }}>قيمة التدريب</span>.</T>
          </div>
        </div>
        <Img src={staticFile(BRAND.logo)} style={{ position: 'absolute', top: 1260, left: 540 - 110, width: 220, opacity: 0.9 * clamp((t - 39.8) / 0.5) }} />
      </Scene>

      {/* S18 — لسّا محتار؟ */}
      <Scene t={t} a={40.6} b={42.78}>
        <Vis>
          <div style={{ position: 'absolute', left: 420 - 290, top: 80, width: 580, height: 580, borderRadius: '50%', border: `4px dashed ${al(NAVY,.15)}`, transform: `scale(${0.6 + 0.4 * eo(t, 40.65, 0.5)})`, opacity: eo(t, 40.65, 0.5) }} />
          <Pop t={t} at={40.68} damping={7} style={{ position: 'absolute', left: 420 - 160, top: 210, width: 320, height: 320, borderRadius: '50%', background: PURPLE, color: '#fff', ...center, fontSize: 220, fontWeight: 900, lineHeight: 1, boxShadow: `0 0 0 26px ${al(PURPLE,.15)}, 0 0 130px ${al(PURPLE,.6)}` }}>
            <span style={{ transform: `translateY(${t > 41.4 ? -18 * Math.abs(Math.sin((t - 41.4) * 5)) : 0}px)` }}>؟</span>
          </Pop>
          <div style={{ position: 'absolute', left: 420 - 290, top: 80, width: 580, height: 580, transform: `rotate(${-60 + 180 * Easing.out(Easing.quad)(clamp((t - 40.65) / 2.2))}deg)`, opacity: clamp((t - 40.65) / 0.3) }}>
            <div style={{ position: 'absolute', top: -60, left: 290 - 60, width: 120, height: 120, borderRadius: 34, background: TEAL, ...center, boxShadow: `0 24px 60px ${al(NAVY,.16)}` }}><Laptop s={64} /></div>
            <div style={{ position: 'absolute', bottom: -60, left: 290 - 60, width: 120, height: 120, borderRadius: 34, background: NAVY, ...center, boxShadow: `0 24px 60px ${al(NAVY,.16)}` }}><Building s={64} /></div>
          </div>
        </Vis>
        <Txt>
          <Pop t={t} at={40.8} from={0.7}><T s={110}>لسّا <HL c="t">محتار؟</HL></T></Pop>
          <Up t={t} at={41.4} dy={20}><T s={60} w={800} c={MUTED}>شو الأنسب لأسلوبك</T></Up>
        </Txt>
      </Scene>

      {/* S19 — اكتب «تدريب» */}
      <Scene t={t} a={42.78} b={44.5}>
        <Vis>
          <Up t={t} at={42.9} dy={400} d={0.6} style={{ position: 'absolute', top: 80, left: 0, right: 0 }}>
            <div style={{ ...card, padding: 40, display: 'flex', flexDirection: 'column', gap: 30, boxShadow: `0 50px 110px ${al(NAVY,.14)}` }}>
              <div style={{ ...center }}><span style={{ width: 90, height: 9, borderRadius: 99, background: '#DCDAE6' }} /></div>
              <div style={{ fontSize: 36, fontWeight: 900, textAlign: 'center' }}>التعليقات</div>
              {[[160, 400, '#CDEFF2'], [120, 320, '#E3DBFD']].map(([a, b, c]: any, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                  <span style={{ width: 72, height: 72, borderRadius: '50%', background: c, flexShrink: 0 }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}><div style={{ width: a, height: 20, borderRadius: 10, background: '#EEEDF3' }} /><div style={{ width: b, height: 20, borderRadius: 10, background: '#EEEDF3' }} /></div>
                </div>
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: 14, borderRadius: 99, border: `4px solid ${TEAL}`, boxShadow: `0 0 0 10px ${al(TEAL,.15)}` }}>
                <span style={{ ...center, width: 72, height: 72, borderRadius: '50%', background: NAVY, flexShrink: 0 }}><User s={40} /></span>
                <span style={{ flexGrow: 1, display: 'flex', alignItems: 'center', fontSize: 50, fontWeight: 900 }}>
                  <span style={{ clipPath: `inset(0 0 0 ${100 - 100 * clamp(Math.floor(clamp((t - 43.65) / 0.55) * 5) / 5)}%)` }}>تدريب</span>
                  <span style={{ width: 5, height: 54, background: PURPLE, marginRight: 8, opacity: Math.round((t * 3.3) % 1) }} />
                </span>
                <span style={{ ...center, width: 92, height: 92, borderRadius: '50%', background: PURPLE, flexShrink: 0, transform: `scale(${t > 44.28 && t < 44.45 ? 0.82 : 1})` }}><Send /></span>
              </div>
            </div>
          </Up>
        </Vis>
        <Txt>
          <Up t={t} at={42.85} dy={20}><T s={60} w={800} c={MUTED}>اكتب بتعليق كلمة</T></Up>
          <Pop t={t} at={43.4} from={0.6}><T s={130} c={PURPLE}>«تدريب»</T></Pop>
        </Txt>
      </Scene>

      {/* S20 — the shortcut + end card */}
      <Scene t={t} a={44.5} b={END + 1}>
        <div style={{ opacity: fadeOut(t, 46.35, 0.25) }}>
          <Vis>
            <svg width="840" height="740" viewBox="0 0 840 740" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              <path d="M420 700 C 120 680, 120 600, 330 560 S 760 520, 660 430 S 200 390, 240 300 S 520 260, 420 170" pathLength={1} fill="none" stroke="#C9C6D6" strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - eio(t, 44.6, 1.0)} opacity={t > 45.8 ? 0.35 : 1} />
              <path d="M420 700 L420 170" pathLength={1} fill="none" stroke={TEAL} strokeWidth={40} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - eio(t, 45.7, 0.6)} opacity={0.3} />
              <path d="M420 700 L420 170" pathLength={1} fill="none" stroke={TEAL} strokeWidth={16} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - eio(t, 45.7, 0.6)} />
              <circle cx="420" cy="700" r="26" fill={NAVY} />
              <g style={{ transformOrigin: '420px 170px', transform: `scale(${sp(t, 46.15, 10)})` }}><path d="M420 170 V90" stroke={NAVY} strokeWidth={7} strokeLinecap="round" /><path d="M420 90 L500 114 L420 140 Z" fill={PURPLE} /></g>
            </svg>
            <div style={{ position: 'absolute', top: 668, left: 470, fontSize: 34, fontWeight: 800, color: MUTED, opacity: clamp((t - 44.6) / 0.3), whiteSpace: 'nowrap' }}>إنت هون</div>
            <Pop t={t} at={46.2} from={0.5} style={{ position: 'absolute', top: 70, right: 470 }}><div style={{ padding: '8px 24px', borderRadius: 20, background: NAVY, color: '#fff', fontSize: 34, fontWeight: 800, whiteSpace: 'nowrap' }}>مسارك</div></Pop>
          </Vis>
          <Txt>
            <Up t={t} at={44.55} dy={20}><T s={54} w={800} c={MUTED}>ورح نساعدك تختار المسار</T></Up>
            <Up t={t} at={44.9} dy={20}><T s={96}>يلّي <HL c="t">بيختصر</HL></T></Up>
            <Up t={t} at={45.2} dy={20}><T s={96}>عليك الطريق</T></Up>
          </Txt>
        </div>
        {t >= 46.5 && <>
          <div style={{ position: 'absolute', left: 540 - 300, top: 760 - 300, width: 600, height: 600, borderRadius: '50%', background: '#fff', boxShadow: `0 60px 140px ${al(PURPLE,.28)}`, transform: `scale(${sp(t, 46.5, 12)})` }} />
          <div style={{ position: 'absolute', left: 540 - 230, top: 760 - 120, width: 460, transform: `scale(${0.5 + 0.5 * sp(t, 46.6, 11)})`, opacity: clamp((t - 46.6) / 0.2) }}><Img src={staticFile(BRAND.logo)} style={{ width: 460 }} /></div>
          <Up t={t} at={47.0} dy={30} style={{ position: 'absolute', top: 1180, left: 0, right: 0, ...center }}>
            <div style={{ padding: '18px 44px', borderRadius: 99, background: NAVY, color: '#fff', fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap' }}>اكتب <span style={{ color: TEAL }}>«تدريب»</span> بالتعليقات</div>
          </Up>
        </>}
      </Scene>

      <AbsoluteFill style={{ background: '#fff', opacity: flash, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
