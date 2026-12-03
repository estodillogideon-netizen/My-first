// 05 LIGHTS OUT — first 10 s. One take per phrase (reference pace ~1.5 s/shot). Room centre (0,0,9): kid bed x -2.5..-0.45, gap face z 7.98.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'clock', why: 'HOOK: the rule is an object — the town clock hits 9:00 over the LIGHTS OUT sign (frame 0)', keys: [K(R.clock, ['pos:3.0,3.25,6.5,1.55'], 'MS', 0, -8, 38, {push: 1.1})]},
  {name: 'street', why: 'spectacle: the street lamps die one by one, from the far end toward us', keys: [K(R.street, ['pos:-10,3,12.5,6'], 'WS', 72, 14, 40, {push: 1.04})]},
  {name: 'houses', why: 'every light: the house windows + porch light die on "light"', keys: [K(R.houses, ['pos:-0.37,2.8,-0.4,2.4'], 'MS', 8, 6, 40, {push: 1.05})]},
  {name: 'town', why: 'every night: drone glide over the whole dark town, moon only', keys: [K(R.town, ['pos:-4,2,12.5,9'], 'WS', 54, 26, 42, {arc: 10, push: 1.04})]},
  {name: 'bed', why: 'the dark has hands: floor level, push into the black gap under the bed, the hands slide out on "hands"', keys: [K(R.bed, ['pos:-1.35,0.18,8.35,0.5'], 'MS', 4, 3, 52, {push: 1.12})]},
  {name: 'girl', why: 'out of bed: Nina stands by the bed, a hand creeps out behind her heels', keys: [K(R.girl, ['pos:-1.15,0.55,8.55,0.8'], 'FS', 16, 9, 55, {push: 1.06})]},
  {name: 'grab', why: 'PRICE: the hand closes on her ankle on "pull" and she is yanked under (low side angle)', keys: [K(R.grab, ['pos:-1.3,0.45,8.3,0.8'], 'FS', 68, 6, 55, {push: 1.04})]},
  {name: 'beanie', why: 'never come back: her beanie is all that is left, a hand drags it into the dark', keys: [K(R.beanie, ['pos:-1.0,0.12,8.2,0.4'], 'MS', 25, 22, 42, {push: 1.1})]},
  {name: 'poster', why: 'come back: MISSING poster on a dead lamp post, flapping', keys: [K(R.poster, ['pos:9,1.7,7.83,0.42'], 'MS', 180, 3, 40, {push: 1.12})]},
];
export const KICKS: Kick[] = []; export const WHIPS: Whip[] = []; export const FLASHES: Flash[] = [];
