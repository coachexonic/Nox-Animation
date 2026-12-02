// 02_lights_out solids for the checkers: house walls, stairs, furniture. LOGIC = what a person may not walk through.
import {HX, STAIR, STAIR_END, STAIR_TOP, stairY, BED} from '../../engine/kits/house/house';
type Box = [number, number, number, number, number, number, string];
const b = HX.back;
const WALLS: Box[] = [
  [HX.tvL, HX.salaR, 0, 5.6, b - 0.15, b, 'back wall'], [HX.tvL - 0.15, HX.tvL, 0, 3, b, 1.6, 'TV room left wall'], [HX.salaR, HX.salaR + 0.15, 0, 5.6, b, 1.6, 'sala right wall'],
  [HX.arch - 0.08, HX.arch + 0.08, 0, 3, b, -2.36, 'arch stub'], [HX.arch - 0.08, HX.arch + 0.08, 2.25, 3, -2.4, 1.6, 'arch header'],
  [HX.bedL, HX.bedR, 0, 3, b - 0.15, b, 'bedroom back wall'], [HX.bedL - 0.15, HX.bedL, 0, 3, b, 1.6, 'bedroom left wall'], [HX.bedR, HX.bedR + 0.15, 0, 3, b, 1.6, 'bedroom right wall'],
];
const FURN: Box[] = [
  [35.0, 35.6, 0, 1.0, -1.55, -0.45, 'TV'], [62.45, 62.95, 0, 0.75, -2.5, -2.0, 'nightstand'], [56.9, 57.3, 0, 0.4, -2.4, -1.6, 'toy box'], [45.5, 46.2, 0, 1.2, -1.2, -0.4, 'plant table'],
];
const SOFT: Box[] = [
  [37.45, 38.45, 0, 0.5, -1.9, -0.1, 'sofa'], [BED.x0 - 0.06, BED.x1 + 0.08, 0, BED.top, BED.z0, BED.z1, 'bed'],
  ...Array.from({length: 7}, (_, i): Box => [STAIR.x0 + STAIR.run * 2 * i, STAIR.x0 + STAIR.run * 2 * (i + 1), 0, STAIR.rise * 2 * i + 0.18, STAIR.z0, STAIR.z1, 'stairs']),
  [STAIR_END, HX.salaR, 0, STAIR_TOP, STAIR.z0, STAIR.z1, 'landing'],
];
export const SOLIDS: Box[] = [...WALLS, ...FURN, ...SOFT];
export const LOGIC_SOLIDS: Box[] = [...WALLS.filter((w) => w[2] < 1), ...FURN];
/** ENGINE v2.1: floor height under (x, z): stairs ramp, landing, bed top */
export const FLOOR_AT = (x: number, z: number) => {
  if (z > STAIR.z0 && z < STAIR.z1 && x > STAIR.x0 - 0.05 && x < HX.salaR) return stairY(x);
  if (x > BED.x0 && x < BED.x1 && z > BED.z0 && z < BED.z1) return BED.top;
  return 0;
};
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
