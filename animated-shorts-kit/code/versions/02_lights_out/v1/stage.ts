// 02_lights_out staging: Junjun, the shadow and the house state per frame (identity timeline: old frame = real frame).
// Every time comes from a narration word (T(shot, word)), so swapping in the real voice re-times the whole film.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {PersonP, type ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {stairY, STAIR, STAIR_END, STAIR_TOP, BED, type HouseState} from '../../engine/kits/house/house';
import type {ShadowP} from '../../engine/kits/house/shadow';
import {events} from './look';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  house: HouseState; shadow: ShadowP | null; hand: {p: V3; k: number; ang: number} | null};

// ---------- helpers ----------
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const ramp = (t: number, a: number, d: number) => cl((t - a) / d);
type K4 = [number, number, number, number];   // [t, x, y, z]
/** piecewise path; ease: 's' smooth (start+stop), 'l' linear, 'o' ease-out (arrive soft), 'i' ease-in */
function path(keys: K4[], t: number, ease: string = 's'): V3 {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2], keys[0][3]];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i], u0 = (t - a[0]) / (b[0] - a[0]), e = ease[Math.min(ease.length - 1, i - 1)];
    const u = e === 'l' ? u0 : e === 'o' ? 1 - (1 - u0) * (1 - u0) : e === 'i' ? u0 * u0 : sm(u0);
    return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u];
  }
  const k = keys[keys.length - 1]; return [k[1], k[2], k[3]];
}
/** action list by absolute time: [[t, act, expr, extra], ...] -> act/expr/from/k/lf like rig.seq */
function acts(t: number, list: [number, ActName, Expr, Partial<PersonP>?][], fade = 0.2): Partial<PersonP> {
  let i = 0; while (i + 1 < list.length && list[i + 1][0] <= t) i++;
  const [a, act, expr, x] = list[i], prev = i > 0 ? list[i - 1] : null;
  return {act, expr, lf: Math.round((t - a) * 30), from: prev ? {act: prev[1], expr: prev[2]} : undefined, k: prev ? cl((t - a) / fade) : 1, ...(x ?? {})};
}

// ---------- the timing sheet (all from narration words) ----------
let S: ReturnType<typeof sheet> | null = null;
function sheet() {
  const [c1, inSala, c2, room, c3] = events();
  return {
    c1, inSala, c2, room, c3,
    junjun: T('hook', 'Junjun'), tvOff: T('ready', 'TV') + 0.1, stand: T('ready', 'Tahimik') + 0.15, swArr: T('ready', 'switch') - 0.2,
    sprinter: T('ready', 'sprinter'), rule: T('ready', 'patakaran'), darating: T('ready', 'darating'),
    run: T('run', 'Takbo'), hugis: T('run', 'hugis'), paa: T('run', 'paa'), mukha: T('run', 'mukha'), arms: T('run', 'Mahahabang'), dumulas: T('sala', 'Dumulas'),
    ligtas: T('sala', 'Ligtas'), huminto: T('sala', 'Huminto'), naghintay: T('sala', 'naghintay'),
    pero: T('stairs', 'Pero'), hagdan: T('stairs', 'hagdan'), sw2: T('stairs', 'switch'), silip: T('stairs', 'Sumisilip'),
    lumingon: T('climb', 'Lumingon'), malapit: T('climb', 'malapit'), tatlong: T('climb', 'Tatlong'), dalawa: T('climb', 'Dalawa'), isa: T('climb', 'Isa'),
    sara: T('room', 'Sara'), bukas: T('room', 'Bukas'), libong: T('room', 'Libong'),
    huling: T('last', 'Huling'), kama: T('last', 'kama'), talon: T('last', 'Talon'), isa2: T('last', 'Isa'), dalawa2: T('last', 'dalawa'),
    lipad: T('jump', 'Lumipad'), lapag: T('jump', 'Lumapag'), talukbong: T('jump', 'Nagtalukbong'), humila: T('jump', 'humila'), loob: T('jump', 'loob'),
    galaw: T('shake', 'Gumalawgalaw'), tahimik: T('shake', 'tahimik'), end: T('end', 'Tatlong'),
  };
}
const SW_X = [39.35, 41.5, 58.9];   // where Junjun stands at each switch (the switch is 0.2 m behind him)
const SOFA: V3 = [37.82, 0, -1.0];

// ---------- Junjun ----------
function junjun(t: number, s: ReturnType<typeof sheet>): PersonP | null {
  const base = {who: 'junjun' as const, seed: 3};
  // hook: sitting on the sofa watching TV (faces -x)
  if (t < s.stand) return {...base, p: SOFA, sit: true, view: 'side', dir: -1, ...acts(t, [[0, 'idle', 'tired'], [s.junjun + 0.3, 'idle', 'neutral'], [s.tvOff, 'idle', 'worried']]), look: -0.4};
  // stand up, walk to the switch, sprinter crouch
  if (t < s.run) {
    const p = path([[s.stand, 37.3, 0, -1.0], [s.stand + 0.35, 37.35, 0, -1.1], [s.swArr, SW_X[0], 0, -2.25]], t, 'ls');
    const arrived = t >= s.swArr;
    return {...base, p, pace: 1.9, view: arrived ? 'side' : 'auto', dir: arrived ? 1 : undefined,
      ...acts(t, [[s.stand, 'walk', 'worried'], [s.swArr, 'reach', 'worried'], [s.sprinter, 'ready', 'worried'], [s.rule, 'ready', 'shock', {look: -0.8}], [s.darating, 'ready', 'worried'], [s.c1, 'ready', 'shock']])};
  }
  // run: sprint out, slow motion through the archway while the shadow is born, then slide into the lit sala
  if (t < s.pero) {
    const slow0 = s.run + 0.45, slow1 = s.dumulas - 0.3;
    const p = path([[s.run, SW_X[0], 0, -2.25], [slow0, 40.1, 0, -1.55], [slow1, 40.55, 0, -1.3], [s.dumulas + 0.45, 41.35, 0, -1.0]], t, 'ilo');
    if (t < s.dumulas + 0.45) return {...base, p, view: 'side', dir: 1, act: 'run', expr: 'shock', pace: t > slow0 && t < slow1 ? 0.22 : 1.45, look: t > s.hugis && t < slow1 ? -0.9 : 0};
    return {...base, p, view: 'front', gaze: [39.4, 1, -1.4],
      ...acts(t, [[s.dumulas + 0.45, 'tired', 'worried'], [s.ligtas, 'idle', 'happy'], [s.huminto, 'scared', 'worried'], [s.naghintay, 'idle', 'worried']])};
  }
  // stairs: look up at the stairs, walk to switch 2, crouch, click, climb two steps at a time
  if (t < s.room) {
    if (t < s.c2 + 0.2) {
      const p = path([[s.pero, 41.35, 0, -1.0], [s.hagdan, 41.35, 0, -1.0], [s.sw2 - 0.1, SW_X[1], 0, -2.15]], t);
      const at = t >= s.sw2 - 0.1;
      return {...base, p, pace: 1.9, view: at ? 'side' : 'auto', dir: at ? 1 : undefined, ...(t < s.hagdan ? {gaze: [43.5, 2.5, -2.1] as V3} : {}),
        ...acts(t, [[s.pero, 'idle', 'worried'], [s.hagdan, 'walk', 'worried'], [s.sw2 - 0.1, 'ready', 'worried'], [s.silip, 'ready', 'shock', {look: -0.9}], [s.c2, 'ready', 'shock']])};
    }
    // climb: x along the stairs, y = step ramp, then into the upstairs door
    const top = s.isa + 0.25, door = s.room - 0.05;
    const x = path([[s.c2 + 0.2, SW_X[1], 0, 0], [s.c2 + 0.5, STAIR.x0, 0, 0], [top, STAIR_END, 0, 0], [door, 45.7, 0, 0]], t, 'ilo')[0];
    const z = t < top ? -2.1 : -2.1 - 0.25 * ramp(t, top + 0.1, door - top - 0.1);
    const p: V3 = [x, x < STAIR_END ? stairY(x) : STAIR_TOP, z];
    const back = (t > s.lumingon && t < s.lumingon + 0.9) || (t > s.tatlong && t < top);
    return {...base, p, view: t > top + 0.15 ? 'back' : 'side', dir: 1, act: 'run', expr: back ? 'shock' : 'worried', pace: 1.1, look: back ? -1 : 0};
  }
  // bedroom: back against the shut door, relief, then the last switch
  if (t < s.c3 + 0.25) {
    if (t < s.huling + 0.1) return {...base, p: [57.85, 0, -2.25], view: 'front',
      ...acts(t, [[s.room, 'tired', 'shock'], [s.bukas, 'tired', 'happy'], [s.libong, 'proud', 'smug']])};
    const p = path([[s.huling + 0.1, 57.85, 0, -2.25], [s.huling + 0.7, SW_X[2], 0, -2.25]], t);
    const at = t >= s.huling + 0.7;
    return {...base, p, pace: 1.9, view: at ? 'side' : 'auto', dir: at ? 1 : undefined,
      ...acts(t, [[s.huling + 0.1, 'walk', 'smug'], [s.huling + 0.7, 'ready', 'smug'], [s.isa2, 'ready', 'worried'], [s.dalawa2, 'ready', 'shock']])};
  }
  // jump onto the bed, then under the blanket
  const go = s.c3 + 0.25, take = s.lipad - 0.05, land = s.lapag - 0.05;
  if (t < take) return {...base, p: path([[go, SW_X[2], 0, -2.25], [take, 59.45, 0, -2.0]], t, 'l'), view: 'side', dir: 1, act: 'run', expr: 'shock', pace: 1.45};
  if (t < land) {
    const u = (t - take) / (land - take), x = 59.45 + (61.0 - 59.45) * u, y = BED.top * u + 0.75 * 4 * u * (1 - u);
    return {...base, p: [x, y, -2.0 + 0.1 * u], view: 'side', dir: 1, act: 'jump', expr: 'shock', air: true, lf: Math.round((t - take) * 30)};
  }
  if (t < s.talukbong + 0.35) return {...base, p: [61.0, BED.top, -1.9], view: 'front', ...acts(t, [[land, 'scared', 'grin'], [s.talukbong, 'scared', 'closed']])};
  return null;   // under the blanket
}

// ---------- the shadow ----------
function shadow(t: number, s: ReturnType<typeof sheet>, kid: PersonP | null): ShadowP | null {
  const born = s.hugis - 0.15;
  if (t < born) return null;
  const rise = sm((t - born) / 1.1), reach = sm((t - s.arms) / 0.6);
  if (t < s.c2 + 0.15) {
    // grow in the dark corner, glide to the archway, stop at the edge of the light, peek
    const p = path([[born, 36.4, 0, -1.9], [s.arms + 0.4, 36.4, 0, -1.9], [s.dumulas + 0.6, 39.0, 0, -1.55], [s.huminto + 0.4, 39.45, 0, -1.45], [s.silip, 39.45, 0, -1.45], [s.silip + 0.7, 39.8, 0, -1.4]], t, 'issos');
    const lean = 0.35 * sm((t - s.silip) / 0.6);
    return {p, rise, reach: t > s.huminto ? 0.35 + 0.25 * reach * (1 - sm((t - s.huminto) / 0.8)) : reach, dir: 1, lean};
  }
  if (t < s.room) {
    // chase: across the sala, up the stairs, closing the gap step by step (3 steps, 2, 1)
    const kx = kid ? kid.p[0] : STAIR_END;
    const gap = t < s.malapit ? 2.6 - 1.0 * sm((t - s.lumingon) / 0.8) : t < s.tatlong ? 1.2 : t < s.dalawa ? STAIR.run * 3 : t < s.isa ? STAIR.run * 2 : STAIR.run;
    const x = Math.max(path([[s.c2 + 0.15, 39.8, 0, 0], [s.c2 + 1.0, 41.0, 0, 0]], t)[0], kx - gap);
    const z = x < STAIR.x0 - 0.1 ? -1.4 - 0.6 * sm((x - 39.8) / 1.6) : -2.0;
    return {p: [x, x > STAIR.x0 ? stairY(Math.min(x, STAIR_END)) : 0, z], rise: 1, reach: 1, dir: 1, hover: 0.22};
  }
  return null;   // in the bedroom it is already hiding in the bed (the blanket lump)
}

// ---------- house state ----------
function house(t: number, s: ReturnType<typeof sheet>): HouseState {
  const on = (off: number) => (t < off ? 1 : 0);
  const kidUnder = sm((t - s.talukbong - 0.2) / 0.4) * (1 - sm((t - s.tahimik - 0.1) / 0.7));
  const shake = t < s.humila ? 0 : t < s.galaw ? 0.35 : t < s.tahimik ? 1 : 0;
  return {
    tv: on(s.tvOff), lampTV: on(s.c1), lampSala: on(s.c2), lampBed: on(s.c3), sw: [on(s.c1), on(s.c2), on(s.c3)],
    door: t < s.room + 0.08 ? 1.35 : 1.35 * (1 - sm((t - s.room - 0.08) / 0.22)),
    blanket: {lump: t < s.lapag ? 1 : 1 - sm((t - s.talukbong) / 0.5), kid: kidUnder, kidX: 61.05 - 0.15 * sm((t - s.humila) / 0.4), shake, t},
    hand: t < s.humila - 0.3 ? 0 : sm((t - s.humila + 0.3) / 0.35) * (1 - sm((t - s.loob) / 0.35)),
  };
}

export function stage(f: number): Stage {
  const t = f / 30, s = (S ??= sheet()), kid = junjun(t, s), sh = shadow(t, s, kid), h = house(t, s);
  return {people: kid ? [kid] : [], carts: [], extra: [], cars: [], meters: [], things: {}, clock: 1.5, nStoryCars: 0, house: h, shadow: sh,
    hand: h.hand > 0 ? {p: [60.95, BED.top - 0.02, -1.22], k: h.hand, ang: -0.5} : null};
}
