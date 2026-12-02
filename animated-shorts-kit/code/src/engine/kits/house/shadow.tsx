// ENGINE kit "house" - the SHADOW (ENGINE v2.1, 02_lights_out): a faceless floating dark figure with no feet and long arms.
// Same cut-out language as the characters (flat painted cards that face the camera, ball hands), but almost black with a cold
// violet rim so it reads against a dark room. Body = 8 pre-painted frames of drifting smoke tendrils; arms = jointed cards.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../core/clock';
import {NOINK} from '../../look/ink';

export type ShadowP = {
  p: V3;          // floor point under it (it floats `hover` above)
  rise?: number;  // 0 = still a puddle on the floor, 1 = fully grown
  reach?: number; // 0 = arms hanging, 1 = both arms stretched toward `dir`
  dir?: 1 | -1;   // screen side it reaches / leans toward (+1 = right)
  lean?: number;  // forward lean (rad), e.g. peeking round a door frame
  hover?: number; // m above the floor (default 0.18)
  alpha?: number; // fade 0..1
  scale?: number;
};
const BODY = '#100b19', RIM = '#4a3c78';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

/** body frame k of N: head bump, hunched shoulders, tapering into 4 wavy smoke tendrils (no feet). 1 px = 1/300 m */
function drawBody(k: number, N: number) {
  const [c, g] = cv(300, 560), ph = (k / N) * Math.PI * 2;
  const path = () => {
    g.beginPath(); g.moveTo(150, 22);
    g.bezierCurveTo(205, 22, 222, 70, 214, 108);           // head right
    g.bezierCurveTo(250, 118, 272, 150, 268, 200);          // shoulder right (hunched)
    g.bezierCurveTo(262, 290, 236, 340, 222, 380);          // body right
    const tips = [[214, 0.0], [178, 1.3], [128, 2.4], [88, 3.6]];
    let x0 = 222, y0 = 380;
    tips.forEach(([x, o], i) => {
      const len = 130 + 30 * Math.sin(ph + o * 1.7), sway = 16 * Math.sin(ph * 1 + o), tx2 = x + sway, ty = 400 + len;
      g.bezierCurveTo(x0 - 4, y0 + 40, tx2 + 14, ty - 50, tx2, ty);           // down to the tip
      const nx = i < 3 ? tips[i + 1][0] + 18 : 70, ny = 395 + 20 * Math.sin(ph + i);
      g.bezierCurveTo(tx2 - 10, ty - 60, nx + 10, ny + 40, nx, ny);              // back up between tendrils
      x0 = nx; y0 = ny;
    });
    g.bezierCurveTo(52, 330, 36, 260, 32, 200);             // body left
    g.bezierCurveTo(28, 150, 52, 118, 86, 108);             // shoulder left
    g.bezierCurveTo(78, 70, 95, 22, 150, 22);               // head left
    g.closePath();
  };
  // cold rim glow, then the body, then a faint inner gradient (volume)
  g.save(); g.shadowColor = 'rgba(110,90,200,.75)'; g.shadowBlur = 18; path(); g.fillStyle = BODY; g.fill(); g.restore();
  path(); g.lineWidth = 5; g.strokeStyle = RIM; g.stroke(); path(); g.fillStyle = BODY; g.fill();
  const gr = g.createRadialGradient(170, 170, 10, 150, 220, 220); gr.addColorStop(0, 'rgba(60,46,100,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  path(); g.fillStyle = gr; g.fill();
  return tx(c);
}
/** one arm segment card (pivot at the top centre); fingers = 3 long claws on the forearm card */
function drawSeg(hand: boolean) {
  const [c, g] = cv(64, hand ? 420 : 300), h = hand ? 300 : 300;
  g.lineCap = 'round';
  const stroke = (w: number, col: string) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(32, 10); g.quadraticCurveTo(38, h / 2, 32, h - 10); g.stroke(); };
  stroke(26, RIM); stroke(20, BODY);
  if (hand) for (const [a, l] of [[-0.35, 110], [0, 125], [0.35, 105]] as [number, number][]) {
    const x1 = 32 + Math.sin(a) * l, y1 = h - 10 + Math.cos(a) * l;
    for (const [w, col] of [[14, RIM], [9, BODY]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(32, h - 12); g.quadraticCurveTo(32 + Math.sin(a) * l * 0.6 + 8, h + l * 0.5, x1, y1); g.stroke(); }
  }
  return tx(c);
}
const NF = 8;
const useShadowMats = () => useMemo(() => {
  const mk = (t: THREE.Texture) => new THREE.MeshBasicMaterial({map: t, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, depthWrite: true, fog: false, toneMapped: false});
  return {body: Array.from({length: NF}, (_, k) => mk(drawBody(k, NF))), upper: mk(drawSeg(false)), fore: mk(drawSeg(true))};
}, []);
const unit = new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0);   // pivot at the top edge
const unitB = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);   // pivot at the bottom edge

/** the shadow, billboarded to the camera */
export const Shadow: React.FC<{s: ShadowP; f: number; cam: THREE.Vector3}> = ({s, f, cam}) => {
  const M = useShadowMats();
  const rise = s.rise ?? 1, reach = s.reach ?? 0, dir = s.dir ?? 1, sc = s.scale ?? 1, a = s.alpha ?? 1;
  if (rise <= 0.01 || a <= 0.01) return null;
  const t = f / 30, yaw = Math.atan2(cam.x - s.p[0], cam.z - s.p[2]);
  const bob = 0.04 * Math.sin(t * 2.1), hov = (s.hover ?? 0.18) * rise + bob * rise;
  const frame = Math.floor(f / 3) % NF, W = 1.0 * sc, Hh = 1.87 * sc;
  M.body.forEach((m) => { m.opacity = a; });
  M.upper.opacity = M.fore.opacity = a;
  // arms: hanging (slightly forward) -> stretched toward dir; slow creepy finger sway
  const arm = (side: number, ph: number) => {
    const sw = Math.sin(t * 2.6 + ph), up = (-0.25 - 1.25 * reach + 0.12 * sw) * dir, el = (-0.15 - 0.25 * reach + 0.15 * Math.sin(t * 3.1 + ph)) * dir;
    return (<group position={[side * 0.36 * W * dir, Hh * 0.62, 0.01]} rotation={[0, 0, up]}>
      <mesh geometry={unit} material={M.upper} scale={[0.2 * sc, 0.62 * sc, 1]} layers={NOINK} />
      <group position={[0, -0.6 * sc, 0.005]} rotation={[0, 0, el]}><mesh geometry={unit} material={M.fore} scale={[0.2 * sc, 0.86 * sc, 1]} layers={NOINK} /></group>
    </group>);
  };
  return (<group position={[s.p[0], s.p[1] + hov, s.p[2]]} rotation={[0, yaw, 0]}>
    <group rotation={[0, 0, -(s.lean ?? 0) * dir]} scale={[1, rise, 1]}>
      {arm(-1, 1.7)}
      <mesh geometry={unitB} material={M.body[frame]} position={[0, -0.18 * sc, 0]} scale={[W * dir, Hh, 1]} layers={NOINK} />
      {arm(1, 0)}
    </group>
    {/* floor stain under it (darkens the floor, grows with the rise) */}
    <mesh geometry={unitB} rotation={[-Math.PI / 2, 0, 0]} position={[0, -hov + 0.006, 0.35 * sc]} scale={[0.9 * sc * (0.6 + 0.4 * rise), 0.7 * sc, 1]} material={STAIN} renderOrder={1} />
  </group>);
};
const STAIN = (() => { if (typeof document === 'undefined') return null as any; const [c, g] = cv(128, 128), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(8,4,16,.8)'); r.addColorStop(1, 'rgba(8,4,16,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.MeshBasicMaterial({map: tx(c), transparent: true, depthWrite: false, fog: false}); })();

/** a dark hand reaching out from under something (the blanket): grows out of p along `ang` (rad, 0 = up) */
export const DarkHand: React.FC<{p: V3; k: number; ang: number; f: number; cam: THREE.Vector3}> = ({p, k, ang, f, cam}) => {
  const M = useShadowMats();
  if (k <= 0.01) return null;
  const yaw = Math.atan2(cam.x - p[0], cam.z - p[2]), wig = 0.15 * Math.sin(f * 0.5);
  return (<group position={p} rotation={[0, yaw, 0]}>
    <group rotation={[0, 0, Math.PI + ang + wig]}><mesh geometry={unit} material={M.fore} scale={[0.16, 0.7 * k, 1]} layers={NOINK} /></group>
  </group>);
};
