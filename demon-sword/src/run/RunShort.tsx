// "The Running Town": the composition (sharp frames for stills; sub = true renders motion-blur sub-frames). No captions.
// Smooth transitions (the plan's `tr`, how a shot comes in): fade (a dissolve), zoom (a zoom-blur), whip (a sideways
// whip-pan), cut. Crowd runners that would pass through the lens are left out of that frame.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { subFrame, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import { Blob } from "../blocky/Contact";
import { geoOf, plastic, rbox } from "../blocky/mat";
import { clamp, ss } from "../blocky/motion";
import type { V3 } from "../blocky/motion";
import { Glow, LensCtx, Sparkles } from "../goodbye/Fog";
import { Drips } from "../mirror/fx";
import { Bedroom } from "../words/Sets";
import { moodOfShot } from "./mood";
import { Aura, Basement, Bowl, Fireworks, Goblet, GoldStream, Kitchen, Pillow, Stroller, Treadmill, Walker } from "./Props";
import { camFor } from "./shots";
import { Town3 } from "./Town3";
import { stageAt } from "./stage";
import type { HeldKind, Hum, Item, Stage } from "./stage";
import { SHOTS, shotAtFrame } from "./time";
import type { Row } from "./time";

const FAST = new Set(["A01", "B01", "B02", "B04", "J01", "J02", "J03", "N01", "N05", "N06", "N07", "N08", "N09", "P05", "U01"]);
const INSERTS = new Set(["E03", "F04", "H06b", "J06b", "K04", "L04", "B01", "N08", "P02"]);
const FADE = 7, ZOOM_OUT = 4, ZOOM_IN = 7, WHIP_OUT = 3, WHIP_IN = 5;

const heldNode = (k: HeldKind, fill = 0) =>
  k === "phone" ? (
    <group position={[0, 0.02, 0.06]} rotation={[0.5, 0, 0]}>
      <mesh geometry={rbox(0.075, 0.15, 0.012, 0.008)} material={plastic("#1a1a1e", { rough: 0.3 })} />
      <mesh geometry={geoOf("phoneScr", () => new THREE.PlaneGeometry(0.066, 0.135))} material={plastic("#8ac8ff", { rough: 0.2, emissive: "#6ab0f0", ei: 1.2 })} position={[0, 0, 0.007]} />
    </group>
  ) : k === "bowl" ? (
    <group position={[0, -0.06, 0.08]}>
      <Bowl p={[0, 0, 0]} />
    </group>
  ) : k === "lemonade" ? (
    <group position={[0, -0.02, 0.05]}>
      <mesh geometry={geoOf("lemGlass", () => new THREE.CylinderGeometry(0.045, 0.038, 0.13, 14))}>
        <meshPhysicalMaterial color="#f8ec80" transparent opacity={0.8} roughness={0.08} clearcoat={1} />
      </mesh>
      <mesh geometry={geoOf("lemSlice", () => new THREE.CylinderGeometry(0.03, 0.03, 0.006, 12))} material={plastic("#f0e040", { rough: 0.5 })} position={[0.04, 0.06, 0]} rotation={[0, 0, 1.2]} />
    </group>
  ) : (
    <group position={[0, -0.12, 0.05]}>
      <Goblet fill={fill} />
    </group>
  );

/** a loose shoelace trailing from Leo's right shoe */
const Lace: React.FC<{ p: V3; yaw: number }> = ({ p, yaw }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[0, 1].map((i) => (
      <mesh key={i} geometry={geoOf("lace", () => new THREE.CylinderGeometry(0.008, 0.008, 0.32, 6))} material={plastic("#ffffff", { rough: 0.7 })} position={[-0.12 + i * 0.07, 0.02, 0.12 + i * 0.1]} rotation={[Math.PI / 2, 0, 0.6 - i * 1.1]} />
    ))}
  </group>
);

const HumView: React.FC<{ a: Hum }> = ({ a }) => {
  const held = a.held ? { side: a.held.side, node: heldNode(a.held.kind, a.held.fill) } : undefined;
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
    case "stroller":
      return <Stroller p={it.p} yaw={it.yaw} t={t} c={it.c} />;
    case "walker":
      return <Walker p={it.p} yaw={it.yaw} lift={it.lift} />;
    case "treadmill":
      return <Treadmill p={it.p} yaw={it.yaw} t={t} v={it.v} />;
    case "pillow":
      return <Pillow p={it.p} yaw={it.yaw} />;
    case "aura":
      return <Aura c={it.c} t={t} k={it.k2} h={it.h} />;
    case "stream":
      return <GoldStream a={it.a} b={it.b} u={it.u} arc={it.arc} n={it.n} t={t} seed={it.seed} w={it.w} />;
    case "fireworks":
      return <Fireworks c={it.c} u={it.u} n={it.n} seed={it.seed} R={it.R} />;
    case "goblet":
      return (
        <group position={it.p}>
          <Goblet fill={it.fill} />
        </group>
      );
    case "lace":
      return <Lace p={it.p} yaw={it.yaw} />;
    case "drips":
      return <Drips p={it.p} t={it.t} />;
    case "puff": {
      // a breath puff out of the mouth: three soft white clouds drifting forward and fading ("hus")
      const u = it.u;
      return (
        <>
          {[0, 1, 2].map((j) => {
            const d = (0.06 + 0.32 * u) * (1 + 0.35 * j);
            return <Glow key={j} p={[it.p[0] + it.dir[0] * d, it.p[1] + it.dir[1] * d + 0.04 * u * j, it.p[2] + it.dir[2] * d]} s={(0.1 + 0.28 * u) * (1 - 0.18 * j)} c="#f4f8ff" op={it.op * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - 0.22 * j)} />;
          })}
        </>
      );
    }
    default:
      return null;
  }
};

const CROWD = /^[rkpg]\d+$/;
const near = (p: V3, c: V3, r: number) => Math.hypot(p[0] - c[0], p[2] - c[2]) < r;

// ------------------------------------------------------------------ one shot, drawn at time t
const ShotView: React.FC<{ row: Row; t: number; style?: React.CSSProperties }> = ({ row, t, style }) => {
  const st: Stage = stageAt(t, row.id);
  const cam = camFor(row.id, t, st);
  const st0 = stageAt(row.t, row.id);
  const cam0 = camFor(row.id, row.t, st0);
  const e = st.env;
  const mood = moodOfShot(row.id, row.scene, cam0);
  const lens = cam.pos as V3;
  const hums = st.hums.filter((h) => !(CROWD.test(h.key) && near([h.pose.x, 0, h.pose.z], lens, 1.6)));
  const items = st.items.filter((it) => !((it.k === "stroller" || it.k === "walker") && near(it.p, lens, 1.9)) && !(it.k === "blob" && near(it.p, lens, 1.0)));
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]);
  const blur = INSERTS.has(row.id) ? 3.0 : dist < 2.2 ? 2.0 : dist < 4 ? 1.4 : 0.6;
  const scene3d = (
    <View mood={mood} cam={cam} t={t} blur={blur} sky={st.set === "town"}>
      <LensCtx.Provider value={lens}>
        {st.set === "town" ? (
          <>
            <Town3 night={e.night} />
            <Basement t={t} tip={e.tip} shattered={e.shattered} />
          </>
        ) : null}
        {st.set === "kitchen" ? <Kitchen t={t} /> : null}
        {st.set === "bedroom" ? <Bedroom lamp={e.lamp} /> : null}
        {items.map((it, i) => (
          <ItemView key={i} it={it} t={t} />
        ))}
        {hums.map((a) => (
          <HumView key={a.key} a={a} />
        ))}
      </LensCtx.Provider>
    </View>
  );
  return (
    <AbsoluteFill style={{ ...style }}>
      <AbsoluteFill>{scene3d}</AbsoluteFill>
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

export const RunShort: React.FC<{ sub?: boolean; subN?: number; at?: number }> = ({ sub = false, subN = 2, at }) => {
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
