// "The Game Town": the composition (sharp frames for stills; sub = true renders motion-blur sub-frames). No captions; the
// game layer (health bars, numbers, Z's) lives in the 3D world, and a big COMBO text pops over the frame on the combos.
// Smooth transitions (the plan's `tr`, how a shot comes in): fade, zoom (a zoom-blur), whip (a sideways whip-pan), cut.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { subFrame, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import { Blob } from "../blocky/Contact";
import { clamp, ss } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { Glow, LensCtx, Sparkles } from "../goodbye/Fog";
import { Drips } from "../mirror/fx";
import { Kitchen } from "../run/Props";
import { HealthBar, Pop, Stream, Zzz } from "./Bars";
import { City } from "./City";
import { moodOfShot } from "./mood";
import { Bike, Broccoli, Lego } from "./Props";
import { Arcade, Class, Hall } from "./Rooms";
import { camFor } from "./shots";
import { stageAt } from "./stage";
import type { HeldKind, Hum, Item, Stage } from "./stage";
import { SHOTS, shotAtFrame } from "./time";
import type { Row } from "./time";

const FAST = new Set(["B01", "E01", "F02", "H01", "J01", "J03", "K03", "K06", "N06", "P01"]);
const INSERTS = new Set(["A04", "E05", "H06", "J07", "M04", "M05", "N02"]);
const FADE = 7, ZOOM_OUT = 4, ZOOM_IN = 7, WHIP_OUT = 3, WHIP_IN = 5;

const heldNode = (_k: HeldKind) => <Broccoli />;

const HumView: React.FC<{ a: Hum }> = ({ a }) => {
  const held = a.held ? { side: a.held.side, node: heldNode(a.held.kind) } : undefined;
  return <Blocky pose={a.pose} look={a.look} emotion={a.emotion} blink={a.blink} held={held} scale={a.s} face2={a.face2} talk={a.talk ?? 0} />;
};
const ItemView: React.FC<{ it: Item; t: number }> = ({ it, t }) => {
  switch (it.k) {
    case "blob":
      return <Blob p={it.p} sx={it.sx} sz={it.sz} op={it.op} />;
    case "glow":
      return <Glow p={it.p} s={it.s} c={it.c} op={it.op} />;
    case "lamp":
      return <pointLight position={it.p} color={it.c} intensity={it.i} distance={it.d ?? 12} decay={2} />;
    case "sparks":
      return <Sparkles c={it.p} u={it.u} n={it.n ?? 20} spread={it.spread ?? 0.4} seed={5} />;
    case "bike":
      return <Bike p={it.p} yaw={it.yaw} tip={it.tip} t={t} />;
    case "lego":
      return <Lego p={it.p} />;
    case "stream":
      return <Stream a={it.a} b={it.b} u={it.u} c={it.c} t={t} arc={it.arc} n={it.n} seed={it.seed} />;
    case "bar":
      return <HealthBar p={it.p} v={it.bar.v} num={it.bar.num ?? Math.round(it.bar.v * 100)} mode={it.bar.mode} flash={it.bar.flash} op={it.bar.op ?? 1} s={it.bar.s ?? 1} />;
    case "pop":
      return <Pop p={it.p} text={it.text} u={it.u} s={it.s} />;
    case "zzz":
      return <Zzz p={it.p} t={t} seed={it.seed} />;
    case "burst":
      return (
        <>
          <Glow p={it.p} s={3 + 14 * it.u} c="#fff4c8" op={0.85} />
          <Sparkles c={it.p} u={it.u} n={60} spread={4 + 6 * it.u} seed={7} />
        </>
      );
    case "drips":
      return <Drips p={it.p} t={it.t} />;
    default:
      return null;
  }
};


/** the big game text: pops in (overshoot), shakes a little, floats up and fades */
const ComboText: React.FC<{ text: string; u: number }> = ({ text, u }) => {
  const pop = u < 0.12 ? 0.4 + 0.9 * (u / 0.12) : u < 0.22 ? 1.3 - 0.3 * ((u - 0.12) / 0.1) : 1;
  const op = u < 0.8 ? 1 : 1 - (u - 0.8) / 0.2;
  const big = text.includes("1000");
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 330 - 60 * u }}>
      <div
        style={{
          fontFamily: "Poppins, sans-serif", fontWeight: 900, fontSize: big ? 150 : 128, letterSpacing: 2, lineHeight: 1,
          transform: `scale(${pop.toFixed(3)}) rotate(${(-4 + 2 * Math.sin(u * 30) * (1 - u)).toFixed(2)}deg)`, opacity: op,
          background: big ? "linear-gradient(90deg,#ff4a4a,#ffb030,#ffe84a,#4ae07a,#4ab4ff,#b05aff)" : "linear-gradient(180deg,#fff8a0,#ffc020 55%,#ff7a10)",
          WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "6px #1a0a2a",
          filter: "drop-shadow(0 8px 0 #1a0a2a) drop-shadow(0 0 30px rgba(255,200,80,0.8))", textAlign: "center",
        }}
      >
        {text.replace("x", "\u00d7")}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ one shot, drawn at time t
const ShotView: React.FC<{ row: Row; t: number; style?: React.CSSProperties }> = ({ row, t, style }) => {
  const st: Stage = stageAt(t, row.id);
  const cam = camFor(row.id, t, st);
  const st0 = stageAt(row.t, row.id);
  const cam0 = camFor(row.id, row.t, st0);
  const e = st.env;
  const mood = moodOfShot(row.id, row.scene, cam0);
  const lens = cam.pos as V3;
  const hums = st.hums.filter((h) => Math.hypot(h.pose.x - lens[0], h.pose.z - lens[2]) > 0.6);
  const items = st.items;
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]);
  const blur = INSERTS.has(row.id) ? 3.0 : dist < 2.2 ? 2.0 : dist < 4 ? 1.4 : 0.6;
  const scene3d = (
    <View mood={mood} cam={cam} t={t} blur={blur} sky={st.set === "city"}>
      <LensCtx.Provider value={lens}>
        {st.set === "city" ? <City night={e.night} t={t} /> : null}
        {st.set === "hall" ? <Hall t={t} /> : null}
        {st.set === "class" ? <Class /> : null}
        {st.set === "home" ? <Kitchen t={t} treadmills={false} /> : null}
        {st.set === "arcade" ? <Arcade t={t} screen={e.screen} /> : null}
        {items.map((it, i) => (
          <ItemView key={i} it={it} t={t} />
        ))}
        {hums.map((a) => (
          <HumView key={a.key} a={a} />
        ))}
      </LensCtx.Provider>
    </View>
  );
  const combo = e.combo ? t - e.combo.t0 : -1;
  return (
    <AbsoluteFill style={{ ...style }}>
      <AbsoluteFill>{scene3d}</AbsoluteFill>
      {e.burst > 0.01 ? <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(255,250,225,${(0.9 * e.burst).toFixed(3)}), rgba(255,220,120,${(0.35 * e.burst).toFixed(3)}) 60%, rgba(255,200,90,0) 100%)` }} /> : null}
      {combo > 0 && combo < 1.4 && e.combo ? <ComboText text={e.combo.text} u={combo / 1.4} /> : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ transitions
const startF = (r: Row) => Math.round(r.t * 30);
const idx = new Map<string, number>(SHOTS.map((s, i) => [s.id, i]));
type Tr = "cut" | "fade" | "zoom" | "whip";
const whipStyles = (x: number): [React.CSSProperties, React.CSSProperties] => {
  const u = clamp((x + WHIP_OUT) / (WHIP_OUT + WHIP_IN));
  const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  const bl = 22 * Math.sin(Math.PI * u);
  return [
    { transform: `translateX(${(-100 * e).toFixed(2)}%)`, filter: `blur(${bl.toFixed(2)}px)` },
    { transform: `translateX(${(100 * (1 - e)).toFixed(2)}%)`, filter: `blur(${bl.toFixed(2)}px)` },
  ];
};
const trOf = (r: Row): Tr => ((r as unknown as { tr?: Tr }).tr ?? "cut");

export const GameShort: React.FC<{ sub?: boolean; subN?: number; at?: number }> = ({ sub = false, subN = 2, at }) => {
  const g = useCurrentFrame();
  const ready = useFonts();
  const f = at !== undefined ? at : g;
  const n0 = sub ? Math.floor(f / subN) : f;
  const row = shotAtFrame(n0);
  const shutter = FAST.has(row.id) ? 0.3 : 0.45;
  const { fp } = sub ? subFrame(f, subN, shutter) : { fp: f };
  if (!ready) return <AbsoluteFill style={{ background: "#05060c" }} />;
  const i = idx.get(row.id) ?? 0;
  const next = SHOTS[i + 1];
  const tIn = Math.max(row.t, fp / 30);
  const fromStart = fp - startF(row);
  const toNext = next ? startF(next) - fp : 999;
  const layers: React.ReactNode[] = [];
  let mainStyle: React.CSSProperties = {};
  const trIn = trOf(row);
  const prev = i > 0 ? SHOTS[i - 1] : undefined;
  if (trIn === "fade" && prev && fromStart < FADE) {
    const k = ss(-FADE, FADE, fromStart);
    layers.push(<ShotView key="prevFade" row={prev} t={fp / 30} />);
    mainStyle = { opacity: k };
  } else if (trIn === "zoom" && fromStart < ZOOM_IN) {
    const k = clamp(fromStart / ZOOM_IN);
    const e = 1 - Math.pow(1 - k, 2.2);
    mainStyle = { transform: `scale(${(1.22 - 0.22 * e).toFixed(4)})`, filter: `blur(${(14 * (1 - e)).toFixed(2)}px) brightness(${(1.25 - 0.25 * e).toFixed(3)})` };
  } else if (trIn === "whip" && prev && fromStart < WHIP_IN) {
    const [a, b] = whipStyles(fromStart);
    layers.push(<ShotView key="prevWhip" row={prev} t={fp / 30} style={a} />);
    mainStyle = b;
  }
  if (next) {
    const trN = trOf(next);
    if (trN === "fade" && toNext <= FADE) {
      const k = ss(-FADE, FADE, -toNext);
      layers.push(<ShotView key="main" row={row} t={tIn} style={mainStyle} />);
      layers.push(<ShotView key="nextFade" row={next} t={fp / 30} style={{ opacity: k }} />);
      return <AbsoluteFill style={{ background: "#05060c", overflow: "hidden" }}>{layers}</AbsoluteFill>;
    }
    if (trN === "zoom" && toNext <= ZOOM_OUT) {
      const k = clamp(1 - toNext / ZOOM_OUT);
      const e = k * k;
      mainStyle = { ...mainStyle, transform: `scale(${(1 + 0.25 * e).toFixed(4)})`, filter: `blur(${(12 * e).toFixed(2)}px) brightness(${(1 + 0.3 * e).toFixed(3)})` };
    } else if (trN === "whip" && toNext <= WHIP_OUT) {
      const [a, b] = whipStyles(-toNext);
      layers.push(<ShotView key="main" row={row} t={tIn} style={a} />);
      layers.push(<ShotView key="nextWhip" row={next} t={fp / 30} style={b} />);
      return <AbsoluteFill style={{ background: "#05060c", overflow: "hidden" }}>{layers}</AbsoluteFill>;
    }
  }
  layers.push(<ShotView key="main" row={row} t={tIn} style={mainStyle} />);
  return <AbsoluteFill style={{ background: "#05060c", overflow: "hidden" }}>{layers}</AbsoluteFill>;
};
