// 02_lights_out light story: one night interior. Darkness (MOOD) follows Junjun: lit room 0.38, dark room 1 (blue night grade,
// blue character tint). The practical lamps + moon windows live in the house kit and are switched in stage.ts (house state).
import type {Tod} from '../../engine/look/look';
import {T} from '../../engine/core/clock';
export const TOD: [number, Tod][] = [[0, 'workshop']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
const ramp = (t: number, a: number, d = 0.15) => Math.min(1, Math.max(0, (t - a) / d));
let EV: number[] | null = null;
/** [click1, inSala, click2, inBedroom, click3] (real seconds) */
export const events = () => (EV ??= [T('click1', 'Click') + 0.05, T('sala', 'Dumulas') + 0.35, T('click2', 'Click') + 0.05, T('room', 'Kwarto'), T('click3', 'Click') + 0.05]);
/** darkness around Junjun 0 (lit) .. 1 (dark) */
export const darkAt = (t: number) => { const [c1, s, c2, r, c3] = events(), LIT = 0.38;
  let k = LIT + (1 - LIT) * ramp(t, c1);
  k += (LIT - 1) * ramp(t, s, 0.4); k += (1 - LIT) * ramp(t, c2); k += (LIT - 1) * ramp(t, r, 0.05); k += (1 - LIT) * ramp(t, c3);
  return k; };
/** night mood 0..1 (0 = none) */
export const MOOD = (f: number) => darkAt(f / 30);
/** ENGINE v2.1: sun (here: cold moonlight from the open front) and sky/ambient fill multipliers */
export const LIGHT_K = (f: number) => { const k = darkAt(f / 30); return {sun: 0.32, fill: 0.62 + 0.1 * k}; };
