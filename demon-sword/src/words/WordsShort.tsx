// "I Can See Everyone's Last Words": the composition (sharp frames for stills; sub = true renders motion-blur
// sub-frames). No captions (the only text is the words floating over people's heads, part of the story).
// Smooth transitions (the plan's `tr`, how a shot comes in): fade (a dissolve), zoom (a zoom-blur), whip (a sideways
// whip-pan), cut. Mirror shots (scene "mirror") show the room flipped inside the wooden frame of Kai's mirror.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { subFrame, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import { Blob } from "../blocky/Contact";
import { geoOf, plastic } from "../blocky/mat";
import { clamp, ss } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { facePoint } from "../library/characters";
import { Glow, LensCtx } from "../goodbye/Fog";
import { HomeM } from "../mask/Rooms";
import { Town } from "../mask/Town";
import { Light, Motes, WordCloud, WordSparks } from "./fx";
import { moodOfShot } from "./mood";
import { Bakery, Bedroom, Bench, Bus, BusStop, FlowerShop, Lamps, Market, Truck } from "./Sets";
import { camFor } from "./shots";
import { stageAt, wordLift } from "./stage";
import type { Hum, Item, Stage } from "./stage";
import { SHOTS, shotAtFrame } from "./time";
import type { Row } from "./time";

const FAST = new Set(["C01", "M02", "N02", "N04", "N05", "Q01"]);
const INSERTS = new Set(["Q05", "Q06"]);
const FADE = 7, ZOOM_OUT = 4, ZOOM_IN = 7, WHIP_OUT = 3, WHIP_IN = 5;

const heldNode = (k: "mug" | "apple") =>
  k === "mug" ? (
    <group position={[0, 0.02, 0.06]}>
      <mesh geometry={geoOf("mug", () => new THREE.CylinderGeometry(0.045, 0.04, 0.1, 14))} material={plastic("#f4f0e8", { rough: 0.35 })} />
      <mesh geometry={geoOf("mugTea", () => new THREE.CircleGeometry(0.04, 14))} material={plastic("#7a4a2a", { rough: 0.2 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]} />
    </group>
  ) : (
    <mesh geometry={geoOf("appleH", () => new THREE.SphereGeometry(0.06, 12, 8))} material={plastic("#c8282a", { rough: 0.35 })} position={[0, 0.02, 0.05]} />
  );

const HumView: React.FC<{ a: Hum; t: number; mirror: boolean }> = ({ a, t, mirror }) => {
  const held = a.held ? { side: a.held.side, node: heldNode(a.held.kind) } : undefined;
  const body = <Blocky pose={a.pose} look={a.look} emotion={a.emotion} blink={a.blink} held={held} scale={a.s} face2={a.face2} talk={a.talk ?? 0} shade={a.shade ?? 0} />;
  let words: React.ReactNode = null;
  if (a.words && (a.words.op ?? 1) > 0.01) {
    const f = facePoint(a.pose, a.s);
    const w = (a.words.w ?? 1.0) * (a.s < 1 ? 0.92 : 1);
    const lying = Math.abs(a.pose.pitch) > 0.6;
    const p: V3 = lying ? [f[0], f[1] + 0.62, f[2]] : [f[0], f[1] + wordLift(a.s, w), f[2]];
    words = <WordCloud p={p} text={a.words.text} style={a.words.style} w={w} op={a.words.op ?? 1} t={t} seed={a.seed} shiver={a.words.shiver ?? 0} mirror={mirror} />;
  }
  return (
    <>
      {(a.light ?? 0) > 0.01 ? <Light k={a.light!}>{body}</Light> : body}
      {words}
    </>
  );
};
const ItemView: React.FC<{ it: Item; t: number }> = ({ it, t }) => {
  switch (it.k) {
    case "blob":
      return <Blob p={it.p} sx={it.sx} sz={it.sz} op={it.op} />;
    case "glow":
      return <Glow p={it.p} s={it.s} c={it.c} op={it.op} />;
    case "lamp":
      return <pointLight position={it.p} color={it.c} intensity={it.i} distance={it.d ?? 12} decay={2} />;
    case "bus":
      return (
        <group position={it.p} rotation={[0, it.yaw ?? 0, 0]}>
          <Bus p={[0, 0, 0]} />
        </group>
      );
    case "truck":
      return <Truck p={it.p} />;
    case "wordSparks":
      return <WordSparks p={it.p} u={it.u} c={it.c} />;
    case "motes":
      return <Motes c={it.p} u={it.u} />;
    case "words":
      return <WordCloud p={it.p} text={it.text} style={it.style} op={it.op} t={t} mirror={it.mirror} w={it.w} />;
    default:
      return null;
  }
};

// ------------------------------------------------------------------ one shot, drawn at time t
const ShotView: React.FC<{ row: Row; t: number; style?: React.CSSProperties }> = ({ row, t, style }) => {
  const st: Stage = stageAt(t, row.id);
  const cam = camFor(row.id, t, st);
  const st0 = stageAt(row.t, row.id);
  const cam0 = camFor(row.id, row.t, st0);
  const e = st.env;
  const mood = moodOfShot(row.id, row.scene, cam0);
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]);
  const blur = INSERTS.has(row.id) ? 3.0 : dist < 2.2 ? 2.0 : dist < 4 ? 1.4 : 0.6;
  const mirror = row.scene === "mirror";
  const scene3d = (
    <View mood={mood} cam={cam} t={t} blur={blur} sky={st.set === "out"}>
      <LensCtx.Provider value={cam.pos as V3}>
        {st.set === "out" ? (
          <>
            <Town night={e.night} t={t} />
            <Lamps night={e.night} />
            <Bakery night={e.night} />
            <FlowerShop night={e.night || e.dusk} />
            <Bench />
            <BusStop />
            <Market night={e.night} />
          </>
        ) : null}
        {st.set === "home" ? <HomeM t={t} /> : null}
        {st.set === "bedroom" ? <Bedroom lamp={e.lamp} mom={e.mom} noMirror={e.noMirror} /> : null}
        {st.items.map((it, i) => (
          <ItemView key={i} it={it} t={t} />
        ))}
        {st.hums.map((a) => (
          <HumView key={a.key} a={a} t={t} mirror={mirror} />
        ))}
      </LensCtx.Provider>
    </View>
  );
  if (mirror) {
    // Kai's mirror: the room flipped inside a wooden frame on the bedroom wall, a faint sheen on the glass
    const box = { left: "9%", right: "9%", top: "6%", bottom: "6%" };
    return (
      <AbsoluteFill style={{ ...style }}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 80% at 50% 45%, #4a5a78 0%, #2a3248 60%, #141a28 100%)" }} />
        <div style={{ position: "absolute", ...box, overflow: "hidden", borderRadius: 10 }}>
          <AbsoluteFill style={{ transform: "scaleX(-1)", filter: "saturate(0.95) brightness(1.02)" }}>{scene3d}</AbsoluteFill>
          <AbsoluteFill style={{ background: "linear-gradient(125deg, rgba(220,235,255,0.16) 0%, rgba(255,255,255,0) 30%, rgba(255,255,255,0) 70%, rgba(200,220,255,0.12) 100%)" }} />
          <AbsoluteFill style={{ boxShadow: "inset 0 0 60px rgba(0,0,0,0.55)" }} />
        </div>
        <div style={{ position: "absolute", left: "calc(9% - 34px)", right: "calc(9% - 34px)", top: "calc(6% - 34px)", bottom: "calc(6% - 34px)", border: "34px solid #7a4e2c", borderRadius: 22, boxShadow: "0 10px 40px rgba(0,0,0,0.6), inset 0 0 0 4px #a8784a, 0 0 0 3px #4a2c16" }} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ ...style }}>
      <AbsoluteFill>{scene3d}</AbsoluteFill>
      {e.dim > 0.02 ? <AbsoluteFill style={{ background: `rgba(4,6,16,${(0.45 * e.dim).toFixed(3)})` }} /> : null}
      {e.flash > 0.01 ? <AbsoluteFill style={{ background: `rgba(255,252,245,${Math.min(1, e.flash).toFixed(3)})` }} /> : null}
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

export const WordsShort: React.FC<{ sub?: boolean; subN?: number; at?: number }> = ({ sub = false, subN = 2, at }) => {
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
