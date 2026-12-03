import React from "react";
import { useCurrentFrame } from "remotion";
import { Composition, getInputProps } from "remotion";
import { BLOCKY_FRAMES, BlockyTest } from "./blocky/BlockyTest";
import { SwordShort } from "./sword/SwordShort";
import { Avatar } from "./sword/Avatar";
import { Thumb } from "./sword/Thumb";
import { Sample, SAMPLE_FRAMES } from "./sample/Sample";
import { TextShort } from "./text/TextShort";
import { FRAMES as TEXT_FRAMES } from "./text/time";
import { HeroShort } from "./hero/HeroShort";
import { FRAMES as HERO_FRAMES } from "./hero/time";
import { CometShort } from "./comet/CometShort";
import { FRAMES as COMET_FRAMES } from "./comet/time";
import { FRAMES } from "./sword/time";
import { MaskLab } from "./mask/Lab";
import { MaskShort } from "./mask/MaskShort";
import { MirrorShort } from "./mirror/MirrorShort";
import { FRAMES as MIRROR_FRAMES } from "./mirror/time";
import { FRAMES as MASK_FRAMES } from "./mask/time";
import { WordsShort } from "./words/WordsShort";
import { FRAMES as WORDS_FRAMES } from "./words/time";
import { StonesShort } from "./stones/StonesShort";
import { FRAMES as STONES_FRAMES } from "./stones/time";
import { RunShort } from "./run/RunShort";
import { Avatar as RunAvatar } from "./run/Avatar";
import { GameShort } from "./game/GameShort";
import { FRAMES as GAME_FRAMES } from "./game/time";
import { FRAMES as RUN_FRAMES } from "./run/time";

// Sword: the Short (sharp, for stills); SwordSub2: 2 sub-frames per output frame at 60 fps for motion blur
// (tools/render_part.sh averages them). SwordPick: chosen frames in a row (look-dev: --props='{"frames":[10,250,...]}').
const PROPS = getInputProps() as { frames?: number[] };
const PICK: number[] = (PROPS.frames ?? []).map(Number);
const TextPick: React.FC = () => {
  const f = useCurrentFrame();
  return <TextShort at={PICK[Math.min(f, PICK.length - 1)] ?? 0} />;
};
const HeroPick: React.FC = () => {
  const f = useCurrentFrame();
  return <HeroShort at={PICK[Math.min(f, PICK.length - 1)] ?? 0} />;
};
const CometPick: React.FC = () => {
  const f = useCurrentFrame();
  return <CometShort at={PICK[Math.min(f, PICK.length - 1)] ?? 0} />;
};
const MaskPick: React.FC = () => {
  const f = useCurrentFrame();
  return <MaskShort at={PICK[Math.min(f, PICK.length - 1)] ?? 0} />;
};
const MirrorPick: React.FC = () => {
  const f = useCurrentFrame();
  return <MirrorShort at={PICK[Math.min(f, PICK.length - 1)] ?? 0} />;
};
const WordsPick: React.FC = () => {
  const f = useCurrentFrame();
  return <WordsShort at={PICK[Math.min(f, PICK.length - 1)] ?? 0} />;
};
const RunPick: React.FC = () => {
  const f = useCurrentFrame();
  return <RunShort at={PICK[Math.min(f, PICK.length - 1)] ?? 0} />;
};
const GamePick: React.FC = () => {
  const f = useCurrentFrame();
  return <GameShort at={PICK[Math.min(f, PICK.length - 1)] ?? 0} />;
};
const StonesPick: React.FC = () => {
  const f = useCurrentFrame();
  return <StonesShort at={PICK[Math.min(f, PICK.length - 1)] ?? 0} />;
};
const SwordPick: React.FC = () => {
  const f = useCurrentFrame();
  return <SwordShort at={PICK[Math.min(f, PICK.length - 1)] ?? 0} />;
};
export const Root: React.FC = () => (
  <>
    <Composition id="BlockyTest" component={BlockyTest} durationInFrames={BLOCKY_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="Sword" component={SwordShort} durationInFrames={FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="SwordSub2" component={SwordShort} durationInFrames={FRAMES * 2} fps={60} width={1080} height={1920} defaultProps={{ sub: true, subN: 2 }} />
    <Composition id="AvatarRen" component={Avatar} durationInFrames={1} fps={30} width={1080} height={1080} defaultProps={{ who: "ren" as const }} />
    <Composition id="AvatarMei" component={Avatar} durationInFrames={1} fps={30} width={1080} height={1080} defaultProps={{ who: "mei" as const }} />
    <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ wide: false }} />
    <Composition id="ThumbWide" component={Thumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ wide: true }} />
    <Composition id="Sample" component={Sample} durationInFrames={SAMPLE_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="SampleSub2" component={Sample} durationInFrames={SAMPLE_FRAMES * 2} fps={60} width={1080} height={1920} defaultProps={{ sub: true, subN: 2 }} />
    <Composition id="Text" component={TextShort} durationInFrames={TEXT_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="TextSub2" component={TextShort} durationInFrames={TEXT_FRAMES * 2} fps={60} width={1080} height={1920} defaultProps={{ sub: true, subN: 2 }} />
    <Composition id="TextPick" component={TextPick} durationInFrames={PICK.length || 1} fps={30} width={1080} height={1920} />
    <Composition id="Hero" component={HeroShort} durationInFrames={HERO_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="HeroSub2" component={HeroShort} durationInFrames={HERO_FRAMES * 2} fps={60} width={1080} height={1920} defaultProps={{ sub: true, subN: 2 }} />
    <Composition id="HeroPick" component={HeroPick} durationInFrames={PICK.length || 1} fps={30} width={1080} height={1920} />
    <Composition id="Comet" component={CometShort} durationInFrames={COMET_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="CometSub2" component={CometShort} durationInFrames={COMET_FRAMES * 2} fps={60} width={1080} height={1920} defaultProps={{ sub: true, subN: 2 }} />
    <Composition id="CometPick" component={CometPick} durationInFrames={PICK.length || 1} fps={30} width={1080} height={1920} />
    <Composition id="Mask" component={MaskShort} durationInFrames={MASK_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="MaskSub2" component={MaskShort} durationInFrames={MASK_FRAMES * 2} fps={60} width={1080} height={1920} defaultProps={{ sub: true, subN: 2 }} />
    <Composition id="MaskPick" component={MaskPick} durationInFrames={PICK.length || 1} fps={30} width={1080} height={1920} />
    <Composition id="MaskLab" component={MaskLab} durationInFrames={8} fps={30} width={1080} height={1920} />
    <Composition id="Mirror" component={MirrorShort} durationInFrames={MIRROR_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="MirrorSub2" component={MirrorShort} durationInFrames={MIRROR_FRAMES * 2} fps={60} width={1080} height={1920} defaultProps={{ sub: true, subN: 2 }} />
    <Composition id="MirrorPick" component={MirrorPick} durationInFrames={PICK.length || 1} fps={30} width={1080} height={1920} />
    <Composition id="Words" component={WordsShort} durationInFrames={WORDS_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="WordsSub2" component={WordsShort} durationInFrames={WORDS_FRAMES * 2} fps={60} width={1080} height={1920} defaultProps={{ sub: true, subN: 2 }} />
    <Composition id="WordsPick" component={WordsPick} durationInFrames={PICK.length || 1} fps={30} width={1080} height={1920} />
    <Composition id="Stones" component={StonesShort} durationInFrames={STONES_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="StonesSub2" component={StonesShort} durationInFrames={STONES_FRAMES * 2} fps={60} width={1080} height={1920} defaultProps={{ sub: true, subN: 2 }} />
    <Composition id="Run" component={RunShort} durationInFrames={RUN_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="RunSub2" component={RunShort} durationInFrames={RUN_FRAMES * 2} fps={60} width={1080} height={1920} defaultProps={{ sub: true, subN: 2 }} />
    <Composition id="Game" component={GameShort} durationInFrames={GAME_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="GameSub2" component={GameShort} durationInFrames={GAME_FRAMES * 2} fps={60} width={1080} height={1920} defaultProps={{ sub: true, subN: 2 }} />
    <Composition id="GamePick" component={GamePick} durationInFrames={PICK.length || 1} fps={30} width={1080} height={1920} />
    <Composition id="RunAvatar" component={RunAvatar} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="RunPick" component={RunPick} durationInFrames={PICK.length || 1} fps={30} width={1080} height={1920} />
    <Composition id="StonesPick" component={StonesPick} durationInFrames={PICK.length || 1} fps={30} width={1080} height={1920} />
    <Composition id="SwordPick" component={SwordPick} durationInFrames={PICK.length || 1} fps={30} width={1080} height={1920} />
  </>
);
