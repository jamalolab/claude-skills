// DEMO SCENES. Rewrite this file for each video.
// Every `t` and every Beat from/to is in ABSOLUTE seconds, straight from timing/words.json.
import React from "react";
import { interpolate } from "remotion";
import { config } from "./config";
import { Beat, C, Center, clamp, dimmed, Mono, Row, useLocal, useV, Word } from "./kit";
import { BigGlyph, Brackets, Glow, Grid, Player, Sparkle, Starburst, Timecode, Timeline, ToolTile, UiMock, Wipe } from "./props";
import { theme } from "./theme";

const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const l = useLocal(t);
  const v = useV();
  const line = interpolate(l, [6, 26], [0, 1], { ...clamp, easing: theme.ease.out });
  const parts = config.brand.name.split(" ");
  return (
    <Center gap={14}>
      <Row gap={34}>
        {parts.map((p, i) => (
          <Word key={i} t={t + i * 0.1} text={p} size={120} v="rise" color={i === parts.length - 1 ? C.accent : undefined} dot={i === parts.length - 1} />
        ))}
      </Row>
      <div style={{ width: (v ? 800 : 1300) * line, height: 3, background: C.accent, margin: "18px 0" }} />
      <Mono t={t + 0.4} size={v ? 26 : 32} color={C.light} style={{ textAlign: "center", lineHeight: 1.6 }}>{config.brand.tagline}</Mono>
    </Center>
  );
};

export const Scenes: React.FC = () => {
  const V = useV();
  return (
    <>
      {/* hook */}
      <Beat from={0} to={1.5} bg="dark">
        <Center gap={0}>
          <Word t={0.15} text="WORDS" size={280} />
          <Row gap={40}><Word t={0.55} text="THAT" size={150} v="rise" /><Word t={0.72} text="MOVE" size={150} v="rise" color={C.accent} dot /></Row>
        </Center>
      </Beat>

      <Beat from={1.5} to={3.0} bg="light">
        <BigGlyph t={2.1} ch="?" x={V ? 540 : 1480} y={V ? 1320 : 540} size={V ? 620 : 680} rot={14} />
        <Center align="flex-start" gap={4} style={{ paddingRight: 800 }} vTop={300}>
          <Word t={1.55} text="WHAT" size={130} v="slide" />
          <Word t={1.72} text="IF EVERY" size={150} v="slide" color={C.accent} />
          <Word t={1.95} text="WORD HIT?" size={130} v="slide" />
        </Center>
      </Beat>

      {/* stacking list with dimmed carry-over */}
      <Beat from={3.0} to={4.0} bg="dark">
        <Center><Row gap={40}><Word t={3.05} text="YOUR" size={150} /><Word t={3.22} text="SCRIPT" size={150} dot /></Row></Center>
      </Beat>
      <Beat from={4.0} to={5.0} bg="accent">
        <Center gap={16}>
          <Word t={3} text="YOUR SCRIPT" size={70} color={dimmed("accent")} />
          <Row gap={40}><Word t={4.05} text="YOUR" size={130} v="slide" /><Word t={4.2} text="VOICE" size={130} v="slide" color={C.light} /></Row>
        </Center>
      </Beat>
      <Beat from={5.0} to={6.2} bg="light">
        <Center gap={16}>
          <Word t={3} text="YOUR SCRIPT" size={70} color={dimmed("light", 0.3)} />
          <Word t={3} text="YOUR VOICE" size={70} color={dimmed("light")} />
          <Row gap={40}><Word t={5.05} text="YOUR" size={120} v="rise" /><Word t={5.2} text="COLOURS" size={120} v="rise" color={C.accent} dot /></Row>
        </Center>
      </Beat>

      {/* numeral */}
      <Beat from={6.2} to={7.3} bg="dark">
        <Center>
          <Row gap={50} style={{ alignItems: "center" }}>
            <Word t={6.25} text="7" size={480} outline color={C.light} v="pop" />
            <Word t={6.45} text="MOVES" size={190} v="slide" dot />
          </Row>
        </Center>
      </Beat>

      {/* entrance variants */}
      <Beat from={7.3} to={8.1} bg="accent"><Center><Word t={7.33} text="SLAM" size={300} /></Center></Beat>
      <Beat from={8.1} to={8.9} bg="dark"><Center><Word t={8.13} text="STRETCH" size={230} v="stretch" color={C.accent} /></Center></Beat>
      <Beat from={8.9} to={9.7} bg="light"><Center><Word t={8.93} text="POP" size={320} v="pop" dot /></Center></Beat>
      <Beat from={9.7} to={10.7} bg="dark"><Center><Word t={9.73} text="TYPED OUT" size={190} v="type" /></Center></Beat>

      {/* timeline */}
      <Beat from={10.7} to={12.7} bg="dark" push={0.03}>
        <div style={{ position: "absolute", left: 0, right: 0, top: V ? 520 : 120, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <Word t={10.75} text="AND A LOT OF" size={70} v="type" color={C.accent} />
          <Word t={11.4} text="KEYFRAMES" size={190} v="stretch" dot />
        </div>
        <Timeline t={10.8} kfStart={11.3} />
      </Beat>

      {/* phone UI */}
      <Beat from={12.7} to={14.3} bg="dark">
        <UiMock t={12.75} />
        <Center align="flex-start" gap={6} style={{ paddingRight: 780 }} vTop={360}>
          <Mono t={12.72} size={30} color={C.accent} style={{ marginBottom: 16 }}>01 / 02</Mono>
          <Word t={12.8} text="UI" size={170} v="slide" />
          <Word t={13.0} text="MOTION" size={170} v="slide" color={C.accent} dot />
        </Center>
      </Beat>

      {/* player */}
      <Beat from={14.3} to={15.7} bg="dark">
        <Player t={14.35} expandAt={15.3} />
        <Center align="flex-start" gap={6} style={{ paddingRight: 860 }} vTop={360}>
          <Mono t={14.32} size={30} color={C.accent} style={{ marginBottom: 16 }}>02 / 02</Mono>
          <Word t={14.4} text="PRESS" size={170} v="slide" />
          <Word t={14.6} text="PLAY" size={170} v="slide" color={C.accent} dot />
        </Center>
      </Beat>

      {/* tiles */}
      <Beat from={15.7} to={17.3} bg="dark">
        <div style={{ position: "absolute", left: 0, right: 0, top: V ? 420 : 110, textAlign: "center" }}><Word t={15.75} text="ALL IN ONE" size={110} v="rise" /></div>
        <ToolTile t={15.85} label="Ty" name="Type" x={V ? 230 : 560} y={V ? 960 : 560} size={V ? 260 : 270} idx={0} fallAt={16.9} />
        <ToolTile t={16.05} label="Mo" name="Motion" x={V ? 540 : 960} y={V ? 960 : 560} size={V ? 260 : 270} idx={1} fallAt={16.95} />
        <ToolTile t={16.25} label="So" name="Sound" x={V ? 850 : 1360} y={V ? 960 : 560} size={V ? 260 : 270} idx={2} fallAt={17.0} />
      </Beat>

      {/* magic */}
      <Beat from={17.3} to={18.6} bg="dark">
        <Starburst t={17.33} x={V ? 540 : 960} y={V ? 960 : 540} size={1040} color={C.accent} />
        <Sparkle t={17.5} x={V ? 190 : 420} y={V ? 500 : 220} size={150} color={C.light} />
        <Sparkle t={17.65} x={V ? 900 : 1520} y={V ? 1420 : 850} size={110} color={C.light} />
        <Center><Word t={17.4} text="MAGIC" size={130} color={C.onAccent} /></Center>
      </Beat>

      {/* motif beats */}
      <Beat from={18.6} to={19.6} bg="dark">
        <Grid t={18.62} color={C.light} />
        <Center><Word t={18.66} text="DESIGN" size={230} /></Center>
      </Beat>
      <Beat from={19.6} to={20.6} bg="accent">
        <Center style={{ paddingBottom: V ? 160 : 180 }}><Word t={19.64} text="TIMING" size={230} v="stretch" /></Center>
        <Timecode t={19.64} color={C.onAccent} />
      </Beat>
      <Beat from={20.6} to={21.5} bg="dark">
        <Wipe t={20.62} color={C.accent} />
        <Center><Word t={20.68} text="CUTS" size={280} color={C.light} /></Center>
      </Beat>
      <Beat from={21.5} to={22.5} bg="light">
        <Brackets t={21.52} color={C.ink} w={V ? 860 : 1200} h={V ? 420 : 480} cx={V ? 540 : 960} cy={V ? 960 : 540} />
        <Center><Word t={21.58} text="DETAIL" size={200} v="rise" dot /></Center>
        <Glow t={21.7} x={V ? 830 : 1430} y={V ? 800 : 340} />
      </Beat>

      {/* close */}
      <Beat from={22.5} to={24.2} bg="accent" push={0.07}>
        <Center gap={4}>
          <Row gap={34}><Word t={22.55} text="MAKE" size={110} v="rise" /><Word t={22.7} text="IT" size={110} v="rise" /></Row>
          <Word t={22.85} text="WORTH" size={230} v="stretch" />
          <Word t={23.2} text="WATCHING" size={210} dot />
        </Center>
      </Beat>

      <Beat from={24.2} to={config.video.duration} bg="dark" noExit push={0.02}>
        <EndCard t={24.25} />
      </Beat>
    </>
  );
};
