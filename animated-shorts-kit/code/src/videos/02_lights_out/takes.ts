// 02_lights_out camera (03_CAMERA_GRAMMAR): continuous takes that travel on the narration word; hard cuts only at a new room
// (sala -> stairs is one house, the bedroom is a cut). Clicks get a snap to the switch + a small kick.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
const CLOCK = 'pos:37.4,2.05,-2.59,0.3', TVS = 'pos:35.56,0.75,-1.0,0.35', SW1 = 'pos:39.15,0.62,-2.59,0.1', SW2 = 'pos:41.3,0.62,-2.59,0.1', SW3 = 'pos:58.7,0.62,-2.59,0.1';
const SH_CORNER = 'pos:36.4,1.0,-1.9,0.75', SH_ARCH = 'pos:39.45,1.0,-1.45,0.6', BED = 'pos:61.1,0.6,-1.9,0.75';
export const TAKES: Take[] = [
  {name: 'hook', why: 'clock 1:30 -> Junjun on the sofa -> TV off -> walk to the switch -> crouch -> snap to the switch on the click', keys: [
    K(R.hook, CLOCK, 'CU', 0, 0, 30, {push: 1.08}),
    K(T('hook', 'karera'), 'junjun', 'MCU', -50, 4, 32, {move: 'arc', dur: 1.0, push: 1.06}),
    K(T('ready', 'TV'), TVS, 'MS', 25, 4, 34, {move: 'pan', dur: 0.7}),
    K(T('ready', 'Tahimik'), 'junjun', 'WS', -30, 18, 40, {move: 'pullpush', dur: 1.0}),
    K(T('ready', 'switch'), 'junjun', 'MS', 30, 4, 34, {move: 'arc'}),
    K(T('ready', 'sprinter'), 'junjun', 'FS', 55, 3, 34, {move: 'pullpush', push: 1.05}),
    K(T('ready', 'patakaran'), 'junjun', 'MCU', 50, 2, 32, {move: 'arc', push: 1.1}),
    K(T('click1', 'Click'), SW1, 'ECU', -35, 0, 30, {move: 'whip', lead: 0.35, dur: 0.22, smooth: 0})]},
  {name: 'run', why: 'sprint out, pull back to reveal the shadow rising in the dark corner, its feet, its face, its arms', keys: [
    K(R.run, 'junjun', 'WS', 30, 4, 38),
    K(T('run', 'hugis'), SH_CORNER, 'FS', 10, 6, 38, {move: 'pullpush', lead: 0.3}),
    K(T('run', 'paa'), 'pos:36.4,0.4,-1.9,0.35', 'MCU', 10, 2, 34, {move: 'arc', lead: 0.3, dur: 0.5}),
    K(T('run', 'mukha'), 'pos:36.4,1.6,-1.9,0.35', 'MCU', 5, 4, 32, {move: 'arc', lead: 0.3, dur: 0.45}),
    K(T('run', 'Mahahabang'), 'pos:36.6,1.15,-1.9,0.95', 'MS', -10, 4, 36, {move: 'pullpush'})]},
  {name: 'sala', why: 'slide into the lit sala, relief, pan to the shadow stopped at the edge of the dark, two-shot', keys: [
    K(R.sala, 'junjun', 'FS', -15, 5, 36),
    K(T('sala', 'Ligtas'), 'junjun', 'MCU', -10, 3, 32, {move: 'arc', push: 1.08}),
    K(T('sala', 'Huminto'), SH_ARCH, 'MS', 20, 2, 34, {move: 'pan'}),
    K(T('sala', 'naghintay'), ['junjun', SH_ARCH], 'FS', 5, 6, 38, {move: 'pullpush'})]},
  {name: 'stairs', why: 'low angle up the 14 steps, the switch at the bottom, the shadow peeking, Junjun on the click', keys: [
    K(R.stairs, 'pos:43.3,1.5,-2.1,1.8', 'FS', 15, -6, 40, {crane: 14}),
    K(T('stairs', 'switch'), 'junjun', 'MS', 45, 6, 34, {move: 'arc'}),
    K(T('stairs', 'Sumisilip'), 'pos:39.8,1.0,-1.4,0.7', 'MS', -20, 2, 34, {move: 'pan'}),
    K(T('click2', 'Click'), 'junjun', 'MCU', 55, 2, 32, {move: 'arc', dur: 0.35})]},
  {name: 'climb', why: 'follow the climb, his look back, the shadow closing the gap 3 - 2 - 1 steps (push on each number)', keys: [
    K(R.climb, 'junjun', 'FS', 15, 26, 38, {push: 1.03}),
    K(T('climb', 'Lumingon'), 'junjun', 'MCU', 35, 24, 32, {move: 'arc'}),
    K(T('climb', 'malapit'), 'junjun', 'WS', -15, 18, 40, {move: 'pullpush'}),
    K(T('climb', 'Tatlong'), 'junjun', 'FS', 10, 20, 38, {move: 'arc', push: 1.04}),
    K(T('climb', 'Dalawa'), 'junjun', 'MS', -5, 20, 36, {move: 'dolly', dur: 0.3}),
    K(T('climb', 'Isa'), 'junjun', 'FS', -12, 18, 34, {move: 'dolly', dur: 0.3, push: 1.06})]},
  {name: 'room', why: 'hard cut: door slams, relief, the lamp, smug', keys: [
    K(R.room, 'junjun', 'MS', 5, 3, 34, {push: 1.06}),
    K(T('room', 'Bukas'), 'pos:62.7,0.7,-2.25,0.3', 'MS', -40, 16, 34, {move: 'pan'}),
    K(T('room', 'Libong'), 'junjun', 'MCU', 10, 2, 32, {move: 'arc', push: 1.1})]},
  {name: 'last', why: 'the last switch, arc to the bed (4 feet), the countdown pushes in, snap to the switch on the click', keys: [
    K(R.last, 'junjun', 'MS', 50, 3, 34),
    K(T('last', 'kama'), ['junjun', BED], 'WS', 0, 16, 40, {move: 'pullpush'}),
    K(T('last', 'Talon'), 'junjun', 'FS', 15, 10, 36, {move: 'arc'}),
    K(T('last', 'Isa'), 'junjun', 'MCU', 12, 3, 32, {move: 'arc', push: 1.1}),
    K(T('last', 'dalawa'), 'junjun', 'MCU', 18, 2, 30, {move: 'dolly', dur: 0.4, push: 1.15}),
    K(T('click3', 'Click'), SW3, 'ECU', -35, 0, 30, {move: 'whip', lead: 0.35, dur: 0.22, smooth: 0})]},
  {name: 'jump', why: 'the whole jump in one frame, push on the blanket, the hand from inside', keys: [
    K(R.jump, 'pos:60.2,0.75,-2.0,1.4', 'FS', 10, 8, 40),
    K(T('jump', 'Nagtalukbong'), BED, 'MS', 15, 12, 36, {move: 'arc', push: 1.05}),
    K(T('jump', 'humila'), 'pos:61.0,0.6,-1.4,0.4', 'MCU', 10, 6, 34, {move: 'dolly', dur: 0.4})]},
  {name: 'shake', why: 'the blanket fights, then goes still and flat', keys: [
    K(R.shake, BED, 'MS', -10, 14, 36, {push: 1.06}),
    K(T('shake', 'tahimik'), BED, 'MS', -5, 14, 36, {move: 'dolly', push: 1.02})]},
  {name: 'end', why: 'pull back to the quiet dark room, slow push on the punchline', keys: [
    K(R.end, 'pos:60.4,1.0,-1.6,1.6', 'FS', 0, 12, 40, {push: 1.04}),
    K(T('end', 'Ngayong'), BED, 'MS', 8, 10, 34, {move: 'arc', dur: 1.6, push: 1.05})]},
];
export const KICKS: Kick[] = [T('click1', 'Click'), T('click2', 'Click'), T('click3', 'Click')].map((t) => ({t: t + 0.05, a: 1.2, z: 0.015}))
  .concat([{t: T('room', 'Kwarto') + 0.25, a: 2, z: 0.02}]);
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
