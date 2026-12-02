// ENGINE kit "house" (ENGINE v2.1, built for 02_lights_out): a small two-room cutaway house at night + a separate bedroom.
// Same style as the grocery kit: low-poly boxes, flat toon materials (lookToon), procedural canvas textures, world ink.
// Dollhouse cutaway: no ceilings, no front walls (the camera stands on the +z side, looking -z).
//   Ground floor  x 34.8..46.4 : TV room (x < 40) | archway at x = 40 | sala with a 14-step staircase to a landing + upstairs door
//   Bedroom       x 56.8..63.4 : door + switch on the back wall, bed with an animated blanket, nightstand lamp, moon window
// Practical lights (pointLights) are switched by the story (HouseState). Moonlight = cool spotlights through the windows.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawWallpaper, drawWood, rep} from '../../look/draw';
import type {V3} from '../../core/clock';

export type HouseState = {
  tv: number;        // TV on 0..1
  lampTV: number;    // TV-room pendant 0..1
  lampSala: number;  // sala pendant 0..1
  lampBed: number;   // bedroom lamp 0..1
  sw: [number, number, number];   // switch toggles (1 = up/on)
  door: number;      // bedroom door open angle (rad, 0 = shut)
  blanket: {lump: number; kid: number; kidX: number; shake: number; t: number};   // lump = hidden shadow, kid = kid under it 0..1
  hand: number;      // dark hand out of the blanket 0..1
};
// ---------- layout (world metres) ----------
export const HX = {tvL: 34.8, arch: 40, salaR: 46.4, back: -2.6, bedL: 56.8, bedR: 63.4};
export const STAIR = {x0: 41.6, run: 0.24, rise: 0.18, n: 14, z0: -2.6, z1: -1.6};
export const STAIR_TOP = STAIR.rise * STAIR.n;            // 2.52 m
export const STAIR_END = STAIR.x0 + STAIR.run * STAIR.n;  // 44.96
/** walking height on the stair line (smooth ramp: feet land on the step noses) */
export const stairY = (x: number) => Math.min(STAIR_TOP, Math.max(0, (x - STAIR.x0) / STAIR.run * STAIR.rise));
export const SWITCH: V3[] = [[39.15, 0.62, -2.59], [41.3, 0.62, -2.59], [58.7, 0.62, -2.59]];
export const BED = {x0: 60.0, x1: 62.3, z0: -2.55, z1: -1.25, top: 0.47};
export const TV: V3 = [35.56, 0.75, -1.0];
export const CLOCK: V3 = [37.4, 2.05, -2.59];

// ---------- textures ----------
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const INK = '#241726';
/** wall clock at a given time (hands drawn, not the kit's fixed clock) */
function drawClockAt(h: number, m: number) {
  const [c, g] = cv(256, 256); g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fillStyle = '#fbf3e0'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.lineCap = 'round'; g.strokeStyle = INK;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.lineWidth = i % 3 ? 5 : 11; g.beginPath(); g.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108); g.stroke(); }
  const hand = (ang: number, len: number, w: number) => { g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ang) * len, 128 - Math.cos(ang) * len); g.stroke(); };
  hand(((h % 12) + m / 60) / 12 * 6.283, 58, 13); hand(m / 60 * 6.283, 88, 9);
  g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fillStyle = '#c8432a'; g.fill();
  return tx(c);
}
/** night window: deep blue sky, stars, a big moon, a far rooftop line */
function drawNightWindow(seed = 1) {
  const [c, g] = cv(256, 320), gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#1b2350'); gr.addColorStop(1, '#3a4f8a');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
  let s = seed * 97; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,250,220,${0.3 + rnd() * 0.6})`; g.fillRect(rnd() * 256, rnd() * 200, 2.5, 2.5); }
  const mx = 170, my = 90; const mg = g.createRadialGradient(mx, my, 20, mx, my, 90); mg.addColorStop(0, 'rgba(255,245,210,.55)'); mg.addColorStop(1, 'rgba(255,245,210,0)'); g.fillStyle = mg; g.fillRect(0, 0, 256, 320);
  g.beginPath(); g.arc(mx, my, 38, 0, 7); g.fillStyle = '#fff3cf'; g.fill(); g.fillStyle = 'rgba(200,190,150,.35)'; for (const [x, y, r] of [[-10, -8, 8], [12, 10, 6], [4, -18, 4]]) { g.beginPath(); g.arc(mx + x, my + y, r, 0, 7); g.fill(); }
  g.fillStyle = '#141a38'; g.beginPath(); g.moveTo(0, 320); g.lineTo(0, 250); for (let x = 0; x <= 256; x += 32) { const hh = 230 + rnd() * 40; g.lineTo(x, hh); g.lineTo(x + 32, hh); } g.lineTo(256, 320); g.closePath(); g.fill();
  // window cross bars + ink frame
  g.fillStyle = '#f2e3c0'; g.fillRect(122, 0, 12, 320); g.fillRect(0, 150, 256, 12); g.lineWidth = 16; g.strokeStyle = INK; g.strokeRect(0, 0, 256, 320);
  return tx(c);
}
/** framed picture / poster */
function drawPoster(kind: 'rocket' | 'family' | 'cat') {
  const [c, g] = cv(256, 320); g.fillStyle = kind === 'rocket' ? '#2a5f9a' : kind === 'cat' ? '#e8b040' : '#f4ead6'; g.fillRect(0, 0, 256, 320);
  g.lineWidth = 8; g.strokeStyle = INK; g.lineJoin = 'round';
  if (kind === 'rocket') {
    for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,250,220,.8)'; g.fillRect((i * 73) % 256, (i * 131) % 320, 3, 3); }
    g.beginPath(); g.moveTo(128, 40); g.quadraticCurveTo(190, 120, 165, 230); g.lineTo(91, 230); g.quadraticCurveTo(66, 120, 128, 40); g.fillStyle = '#f4ead6'; g.fill(); g.stroke();
    g.beginPath(); g.arc(128, 130, 22, 0, 7); g.fillStyle = '#3f9a8c'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(95, 200); g.lineTo(60, 260); g.lineTo(98, 235); g.closePath(); g.fillStyle = '#d0532f'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(161, 200); g.lineTo(196, 260); g.lineTo(158, 235); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(105, 232); g.quadraticCurveTo(128, 310, 151, 232); g.fillStyle = '#f2b234'; g.fill(); g.stroke();
  } else if (kind === 'cat') {
    g.beginPath(); g.arc(128, 175, 80, 0, 7); g.fillStyle = '#f4ead6'; g.fill(); g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 70, 140); g.lineTo(128 + s * 62, 70); g.lineTo(128 + s * 25, 105); g.fill(); g.stroke(); }
    g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 30, 170, 9, 0, 7); g.fill(); }
  } else {
    g.fillStyle = '#cfe0e6'; g.fillRect(20, 20, 216, 200); g.fillStyle = '#7aa04a'; g.fillRect(20, 160, 216, 60);
    for (const [x, r, col] of [[80, 34, '#d0532f'], [150, 34, '#3f9a8c'], [118, 22, '#f2b234']] as [number, number, string][]) { g.beginPath(); g.arc(x, 120, r * 0.7, 0, 7); g.fillStyle = '#fdf9f6'; g.fill(); g.stroke(); g.fillStyle = col; g.fillRect(x - r * 0.6, 150, r * 1.2, 60); g.strokeRect(x - r * 0.6, 150, r * 1.2, 60); }
    g.fillStyle = INK; g.font = '900 34px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center'; g.fillText('PAMILYA', 128, 280);
  }
  g.lineWidth = 18; g.strokeStyle = '#7a3b22'; g.strokeRect(0, 0, 256, 320); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, 250, 314);
  return tx(c);
}
function drawRug(a: string, b: string) {
  const [c, g] = cv(256, 160); g.fillStyle = a; g.fillRect(0, 0, 256, 160); g.strokeStyle = b; g.lineWidth = 10; g.strokeRect(14, 14, 228, 132); g.lineWidth = 4; g.strokeRect(30, 30, 196, 100);
  g.fillStyle = b; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(60 + i * 34, 80); g.lineTo(75 + i * 34, 60); g.lineTo(90 + i * 34, 80); g.lineTo(75 + i * 34, 100); g.closePath(); g.fill(); }
  return tx(c);
}

// ---------- materials ----------
export const useHouseMats = () => useMemo(() => {
  const t = lookToon;
  const wall = (w: number, col?: string) => { const tex = drawWallpaper(1.333); tex.repeat.set(w / 1.333, 1); return t({map: tex, ...(col ? {color: col} : {})}); };
  const wood = (c: string, o: any, rx = 1, ry = 1) => { const tw = drawWood(c, o); tw.repeat.set(rx, ry); return t({map: tw}); };
  const basic = (map: THREE.Texture) => t({map});
  return {
    floor: wood('#a87a48', {planks: 5, seed: 8}, 5, 4), floorBed: wood('#b98a52', {planks: 5, seed: 11}, 3, 4),
    wallTV: wall(5.2), wallSala: wall(6.4), wallSide: wall(4.4), wallBed: wall(6.6, '#bcd6dc'), wallBedSide: wall(4.4, '#bcd6dc'),
    wood: wood('#a86f3e', {planks: 4, seed: 1}), woodD: wood('#6e3b22', {planks: 3, seed: 2}), step: wood('#9a6236', {planks: 1, seed: 4}),
    trim: t({color: '#f2e3c0'}), sofa: t({color: '#d0532f'}), sofaD: t({color: '#b2391f'}), cushion: t({color: '#f2b234'}),
    tvBody: t({color: '#7a3b22'}), tvFace: t({color: '#3a3440'}), metal: t({color: '#2e2a33'}),
    screenOn: new THREE.MeshBasicMaterial({color: new THREE.Color(0.75, 0.95, 1.4), toneMapped: true}), screenOff: t({color: '#1c2026'}),
    shade: t({color: '#2f6f73', side: THREE.DoubleSide}), shadeBed: t({color: '#f2b234', side: THREE.DoubleSide}),
    bulbOn: new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.7, 1.0)}), bulbOff: t({color: '#cfc6b0'}),
    cord: t({color: '#2a2430'}), plate: t({color: '#f4ecd2'}), toggle: t({color: '#d8cdb4'}),
    clock: new THREE.MeshBasicMaterial({map: drawClockAt(1, 30), color: new THREE.Color(0.9, 0.88, 0.85)}),
    win1: new THREE.MeshBasicMaterial({map: drawNightWindow(1)}), win2: new THREE.MeshBasicMaterial({map: drawNightWindow(2)}),
    curtain: t({color: '#3f9a8c', side: THREE.DoubleSide}), curtainBed: t({color: '#d0532f', side: THREE.DoubleSide}),
    rocket: basic(drawPoster('rocket')), family: basic(drawPoster('family')), cat: basic(drawPoster('cat')),
    rug: basic(drawRug('#2f6f73', '#f2b234')), rugBed: basic(drawRug('#d0532f', '#f4ead6')),
    mattress: t({color: '#f4ead6'}), pillow: t({color: '#fbf3e0'}), blanket: t({color: '#4f6c9c', side: THREE.DoubleSide}), blanketD: t({color: '#3a5280', side: THREE.DoubleSide}),
    door: wood('#8a5a32', {planks: 3, vertical: true, seed: 6}), dark: new THREE.MeshBasicMaterial({color: '#07060c'}), night: new THREE.MeshBasicMaterial({color: '#0d0e1c', side: THREE.DoubleSide, fog: false}),
    plant: t({color: '#3f8a4a'}), pot: t({color: '#c8432a'}), ball: t({color: '#d0532f'}), toy: t({color: '#f2b234'}),
  };
}, []);
export type HouseMats = ReturnType<typeof useHouseMats>;

// ---------- geometry helpers ----------
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 14), sph = new THREE.SphereGeometry(1, 16, 12), plane = new THREE.PlaneGeometry(1, 1), circ = new THREE.CircleGeometry(1, 40);
const cone = new THREE.CylinderGeometry(0.35, 1, 1, 20, 1, true);
/** box from min/max corners */
const B: React.FC<{m: THREE.Material; a: V3; b: V3; sh?: boolean}> = ({m, a, b, sh = true}) =>
  <mesh geometry={box} material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} scale={[Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])]} castShadow={sh} receiveShadow />;
const P: React.FC<{m: THREE.Material; p: V3; s: [number, number]; r?: V3}> = ({m, p, s, r}) => <mesh geometry={plane} material={m} position={p} scale={[s[0], s[1], 1]} rotation={r} receiveShadow />;
const Tube: React.FC<{a: V3; b: V3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh geometry={cyl} material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r, len, r]} castShadow />;
};
/** light switch plate on the back wall: toggle up = on */
const Switch: React.FC<{m: HouseMats; p: V3; on: number}> = ({m, p, on}) => (<group position={p}>
  <B m={m.plate} a={[-0.045, -0.07, 0]} b={[0.045, 0.07, 0.018]} sh={false} />
  <mesh geometry={box} material={m.toggle} position={[0, 0.018 * (on * 2 - 1), 0.03]} rotation={[0.5 * (1 - 2 * on), 0, 0]} scale={[0.02, 0.04, 0.02]} />
</group>);
/** pendant lamp hanging from above the frame */
const Pendant: React.FC<{m: HouseMats; p: V3; on: number; top: number}> = ({m, p, on, top}) => (<group>
  <Tube a={[p[0], p[1] + 0.12, p[2]]} b={[p[0], top, p[2]]} r={0.008} m={m.cord} />
  <mesh geometry={cone} material={m.shade} position={[p[0], p[1] + 0.05, p[2]]} scale={[0.26, 0.2, 0.26]} castShadow />
  <mesh geometry={sph} material={on > 0.5 ? m.bulbOn : m.bulbOff} position={[p[0], p[1] - 0.04, p[2]]} scale={0.06} />
</group>);
const Window: React.FC<{m: THREE.Material; cur: THREE.Material; x: number; y: number; z: number; w: number; h: number}> = ({m, cur, x, y, z, w, h}) => (<group>
  <P m={m} p={[x, y, z + 0.01]} s={[w, h]} />
  <B m={cur} a={[x - w / 2 - 0.22, y - h / 2 - 0.25, z]} b={[x - w / 2 + 0.05, y + h / 2 + 0.15, z + 0.06]} />
  <B m={cur} a={[x + w / 2 - 0.05, y - h / 2 - 0.25, z]} b={[x + w / 2 + 0.22, y + h / 2 + 0.15, z + 0.06]} />
  <Tube a={[x - w / 2 - 0.35, y + h / 2 + 0.2, z + 0.06]} b={[x + w / 2 + 0.35, y + h / 2 + 0.2, z + 0.06]} r={0.015} m={cur} />
</group>);

// ---------- the blanket (animated heightfield) ----------
const Blanket: React.FC<{m: HouseMats; s: HouseState['blanket']}> = ({m, s}) => {
  const W = BED.x1 - 0.55 - BED.x0, D = BED.z1 - BED.z0 + 0.06, NX = 36, NZ = 24;
  const g = useMemo(() => new THREE.PlaneGeometry(W, D, NX, NZ).rotateX(-Math.PI / 2), [W, D]);
  const pos = g.attributes.position as THREE.BufferAttribute, cx = BED.x0 + W / 2 + 0.02, cz = (BED.z0 + BED.z1) / 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), u = x / W + 0.5, v = z / D + 0.5;
    const edge = Math.min(1, Math.min(v, 1 - v) / 0.12, u / 0.08);
    let y = BED.top - 0.03 + 0.03 * edge + 0.012 * Math.sin(u * 9 + v * 3) * edge;
    const bump = (bx: number, bz: number, rx: number, rz: number, hgt: number) => { const dx = (cx + x - bx) / rx, dz = (cz + z - bz) / rz; return hgt * Math.exp(-(dx * dx + dz * dz)); };
    y += bump(61.3, -1.95, 0.32, 0.3, 0.09 * s.lump);                                        // something already in the bed (the shadow)
    const sk = s.shake, w1 = Math.sin(s.t * 23) * sk, w2 = Math.sin(s.t * 17 + 1.3) * sk, w3 = Math.sin(s.t * 29 + 2.1) * sk;
    y += bump(s.kidX + 0.12 * w1, -1.9 + 0.1 * w2, 0.42, 0.34, 0.26 * s.kid * (1 + 0.35 * w3));   // the kid under the blanket
    y += bump(s.kidX + 0.45 + 0.2 * w2, -1.75 + 0.15 * w3, 0.2, 0.22, 0.14 * sk * Math.abs(w1));    // kicks
    y += bump(s.kidX - 0.4 + 0.15 * w3, -2.05 + 0.12 * w1, 0.2, 0.2, 0.12 * sk * Math.abs(w2));
    y = Math.max(BED.top - 0.04, y);
    pos.setY(i, y);
  }
  pos.needsUpdate = true; g.computeVertexNormals();
  return (<group position={[cx, 0, cz]}>
    <mesh geometry={g} material={m.blanket} castShadow receiveShadow />
    {/* drape over the front edge and the foot of the bed */}
    <mesh geometry={plane} material={m.blanketD} position={[0, BED.top - 0.15, D / 2]} scale={[W, 0.3, 1]} receiveShadow />
    <mesh geometry={plane} material={m.blanketD} position={[-W / 2, BED.top - 0.15, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[D, 0.3, 1]} receiveShadow />
  </group>);
};

// ---------- the house ----------
export const House: React.FC<{m: HouseMats; s: HouseState; f: number}> = ({m, s, f}) => {
  const {tvL, arch, salaR, back} = HX, H = 3.0, HU = 5.6, flick = 0.8 + 0.2 * Math.sin(f * 0.9) * Math.sin(f * 0.37);
  const steps = Array.from({length: STAIR.n}, (_, i) => i);
  return (<group>
    {/* ===== ground floor ===== */}
    <B m={m.floor} a={[tvL, -0.1, back]} b={[salaR, 0, 9]} sh={false} />
    <B m={m.wallTV} a={[tvL, 0, back - 0.15]} b={[arch, H, back]} />
    <B m={m.wallSala} a={[arch, 0, back - 0.15]} b={[salaR, HU, back]} />
    <B m={m.wallSide} a={[tvL - 0.15, 0, back - 0.15]} b={[tvL, H, 1.6]} />
    <B m={m.wallSide} a={[salaR, 0, back - 0.15]} b={[salaR + 0.15, HU, 1.6]} />
    {/* archway between TV room and sala: back stub + header beam */}
    <B m={m.wallSide} a={[arch - 0.06, 0, back]} b={[arch + 0.06, H, -2.4]} />
    <B m={m.trim} a={[arch - 0.08, 0, -2.42]} b={[arch + 0.08, 2.4, -2.36]} />
    <B m={m.trim} a={[arch - 0.08, 2.25, -2.4]} b={[arch + 0.08, 2.4, 1.6]} />
    <B m={m.wallSide} a={[arch - 0.06, 2.4, -2.4]} b={[arch + 0.06, H, 1.6]} />
    {/* --- TV room --- */}
    <mesh geometry={plane} material={m.rug} position={[37.2, 0.005, -0.8]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.6, 1.7, 1]} receiveShadow />
    <B m={m.woodD} a={[35.0, 0, -1.55]} b={[35.6, 0.5, -0.45]} />
    <B m={m.tvBody} a={[35.05, 0.5, -1.3]} b={[35.55, 1.0, -0.7]} />
    <mesh geometry={plane} material={s.tv > 0.5 ? m.screenOn : m.screenOff} position={[35.56, 0.75, -1.0]} rotation={[0, Math.PI / 2, 0]} scale={[0.46, 0.36, 1]} />
    <Tube a={[35.3, 1.0, -1.0]} b={[35.45, 1.35, -1.25]} r={0.008} m={m.metal} /><Tube a={[35.3, 1.0, -1.0]} b={[35.45, 1.35, -0.75]} r={0.008} m={m.metal} />
    <B m={m.sofa} a={[37.5, 0.1, -1.75]} b={[38.35, 0.3, -0.25]} /><B m={m.sofaD} a={[38.15, 0.1, -1.75]} b={[38.45, 0.78, -0.25]} />
    <B m={m.sofaD} a={[37.45, 0.1, -1.9]} b={[38.45, 0.5, -1.75]} /><B m={m.sofaD} a={[37.45, 0.1, -0.25]} b={[38.45, 0.5, -0.1]} />
    <B m={m.woodD} a={[37.5, 0, -1.85]} b={[38.4, 0.1, -0.15]} />
    <mesh geometry={sph} material={m.cushion} position={[38.12, 0.45, -1.55]} scale={[0.1, 0.17, 0.17]} castShadow />
    <Pendant m={m} p={[37.6, 2.35, -0.9]} on={s.lampTV} top={3.6} />
    <mesh geometry={circ} material={m.clock} position={CLOCK} scale={0.22} />
    <Window m={m.win1} cur={m.curtain} x={36.1} y={1.75} z={back} w={0.9} h={1.1} />
    <P m={m.family} p={[38.9, 1.7, back + 0.02]} s={[0.4, 0.5]} />
    <Switch m={m} p={SWITCH[0]} on={s.sw[0]} />
    {/* --- sala --- */}
    <mesh geometry={plane} material={m.rug} position={[42.6, 0.005, -0.5]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.2, 1.5, 1]} receiveShadow />
    {steps.map((i) => <B key={i} m={m.step} a={[STAIR.x0 + STAIR.run * i, 0, STAIR.z0]} b={[STAIR.x0 + STAIR.run * (i + 1), STAIR.rise * (i + 1), STAIR.z1]} />)}
    {steps.map((i) => <B key={'n' + i} m={m.trim} a={[STAIR.x0 + STAIR.run * i - 0.01, STAIR.rise * (i + 1) - 0.02, STAIR.z1]} b={[STAIR.x0 + STAIR.run * i + 0.03, STAIR.rise * (i + 1) + 0.01, STAIR.z1 + 0.02]} sh={false} />)}
    <B m={m.wallSide} a={[STAIR_END, 0, STAIR.z0]} b={[salaR, STAIR_TOP, STAIR.z1]} />
    <B m={m.step} a={[STAIR_END, STAIR_TOP - 0.04, STAIR.z0]} b={[salaR, STAIR_TOP, STAIR.z1 + 0.04]} />
    {/* banister: posts every second step + rail, landing rail */}
    {steps.filter((i) => i % 2 === 0).map((i) => { const x = STAIR.x0 + STAIR.run * (i + 0.5), y = STAIR.rise * (i + 1); return <Tube key={'p' + i} a={[x, y, STAIR.z1 - 0.05]} b={[x, y + 0.62, STAIR.z1 - 0.05]} r={0.018} m={m.woodD} />; })}
    <Tube a={[STAIR.x0 - 0.05, 0.75, STAIR.z1 - 0.05]} b={[STAIR_END, STAIR_TOP + 0.62, STAIR.z1 - 0.05]} r={0.03} m={m.woodD} />
    <Tube a={[STAIR_END, STAIR_TOP + 0.62, STAIR.z1 - 0.05]} b={[salaR, STAIR_TOP + 0.62, STAIR.z1 - 0.05]} r={0.03} m={m.woodD} />
    <Tube a={[STAIR.x0 + 0.02, 0, STAIR.z1 - 0.05]} b={[STAIR.x0 + 0.02, 0.8, STAIR.z1 - 0.05]} r={0.045} m={m.woodD} />
    {/* upstairs door (open, dark beyond) */}
    <P m={m.dark} p={[45.7, STAIR_TOP + 0.95, back + 0.005]} s={[0.8, 1.9]} />
    <B m={m.trim} a={[45.22, STAIR_TOP, back]} b={[45.3, STAIR_TOP + 1.98, back + 0.05]} /><B m={m.trim} a={[46.1, STAIR_TOP, back]} b={[46.18, STAIR_TOP + 1.98, back + 0.05]} />
    <B m={m.trim} a={[45.22, STAIR_TOP + 1.9, back]} b={[46.18, STAIR_TOP + 1.98, back + 0.05]} />
    <group position={[46.1, STAIR_TOP, back + 0.02]} rotation={[0, -1.1, 0]}><B m={m.door} a={[-0.8, 0, 0]} b={[0, 1.9, 0.04]} /></group>
    <P m={m.cat} p={[42.9, 3.4, back + 0.02]} s={[0.45, 0.56]} />
    <Pendant m={m} p={[43.2, 2.45, -0.6]} on={s.lampSala} top={6.0} />
    <B m={m.woodD} a={[45.5, 0, -1.2]} b={[46.2, 0.55, -0.4]} />
    <mesh geometry={cyl} material={m.pot} position={[45.85, 0.68, -0.8]} scale={[0.1, 0.26, 0.1]} castShadow />
    <mesh geometry={sph} material={m.plant} position={[45.85, 0.98, -0.8]} scale={[0.22, 0.28, 0.22]} castShadow />
    <Switch m={m} p={SWITCH[1]} on={s.sw[1]} />

    {/* ===== bedroom ===== */}
    <B m={m.floorBed} a={[HX.bedL, -0.1, back]} b={[HX.bedR, 0, 9]} sh={false} />
    <B m={m.wallBed} a={[HX.bedL, 0, back - 0.15]} b={[HX.bedR, H, back]} />
    <B m={m.wallBedSide} a={[HX.bedL - 0.15, 0, back - 0.15]} b={[HX.bedL, H, 1.6]} />
    <B m={m.wallBedSide} a={[HX.bedR, 0, back - 0.15]} b={[HX.bedR + 0.15, H, 1.6]} />
    <mesh geometry={plane} material={m.rugBed} position={[59.4, 0.005, -0.9]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.8, 1.2, 1]} receiveShadow />
    {/* door: dark hallway behind, the leaf swings on its hinge at x 57.4 */}
    <P m={m.dark} p={[57.85, 0.95, back - 0.02]} s={[0.9, 1.9]} />
    <B m={m.trim} a={[57.32, 0, back]} b={[57.4, 1.98, back + 0.05]} /><B m={m.trim} a={[58.3, 0, back]} b={[58.38, 1.98, back + 0.05]} /><B m={m.trim} a={[57.32, 1.9, back]} b={[58.38, 1.98, back + 0.05]} />
    <group position={[57.4, 0, back + 0.03]} rotation={[0, -s.door, 0]}><B m={m.door} a={[0, 0, 0]} b={[0.9, 1.9, 0.045]} />
      <mesh geometry={sph} material={m.metal} position={[0.78, 0.95, 0.07]} scale={0.03} /></group>
    <Switch m={m} p={SWITCH[2]} on={s.sw[2]} />
    <P m={m.rocket} p={[59.3, 1.6, back + 0.02]} s={[0.5, 0.62]} />
    <Window m={m.win2} cur={m.curtainBed} x={61.15} y={1.85} z={back} w={0.85} h={0.95} />
    {/* bed */}
    <B m={m.wood} a={[BED.x0, 0.1, BED.z0]} b={[BED.x1, 0.32, BED.z1]} />
    {[[BED.x0 + 0.05, BED.z0 + 0.05], [BED.x0 + 0.05, BED.z1 - 0.05], [BED.x1 - 0.05, BED.z1 - 0.05]].map(([x, z], i) => <B key={i} m={m.woodD} a={[x - 0.05, 0, z - 0.05]} b={[x + 0.05, 0.12, z + 0.05]} />)}
    <B m={m.mattress} a={[BED.x0 + 0.03, 0.32, BED.z0 + 0.02]} b={[BED.x1 - 0.03, 0.44, BED.z1 - 0.02]} />
    <B m={m.woodD} a={[BED.x1 - 0.06, 0, BED.z0]} b={[BED.x1 + 0.08, 0.98, BED.z1]} />
    <B m={m.woodD} a={[BED.x0 - 0.06, 0, BED.z0]} b={[BED.x0 + 0.04, 0.58, BED.z1]} />
    <mesh geometry={sph} material={m.pillow} position={[BED.x1 - 0.32, 0.53, -1.9]} scale={[0.2, 0.09, 0.42]} castShadow />
    <Blanket m={m} s={s.blanket} />
    <B m={m.woodD} a={[62.45, 0, -2.5]} b={[62.95, 0.5, -2.0]} />
    <mesh geometry={cyl} material={m.wood} position={[62.7, 0.56, -2.25]} scale={[0.06, 0.12, 0.06]} />
    <mesh geometry={cone} material={m.shadeBed} position={[62.7, 0.72, -2.25]} scale={[0.16, 0.18, 0.16]} castShadow />
    <mesh geometry={sph} material={s.lampBed > 0.5 ? m.bulbOn : m.bulbOff} position={[62.7, 0.66, -2.25]} scale={0.045} />
    <mesh geometry={sph} material={m.ball} position={[58.6, 0.14, -0.3]} scale={0.14} castShadow />
    <B m={m.toy} a={[56.9, 0, -2.4]} b={[57.3, 0.4, -1.6]} />

    {/* night backdrop behind / above the cutaway rooms (no sky: the house is the whole world) */}
    <mesh geometry={plane} material={m.night} position={[48, 6, back - 0.4]} scale={[60, 16, 1]} />
    <mesh geometry={plane} material={m.night} position={[48, 9, 3]} rotation={[Math.PI / 2, 0, 0]} scale={[60, 16, 1]} />
    {/* ===== practical lights (switched by the story) + moonlight ===== */}
    {s.lampTV > 0.01 && <pointLight position={[37.6, 2.15, -0.9]} intensity={16 * s.lampTV} distance={9} decay={1.5} color={'#ffcf8a'} />}
    {s.tv > 0.01 && <pointLight position={[36.0, 0.85, -1.0]} intensity={5 * s.tv * flick} distance={5} decay={1.6} color={'#8fb6ff'} />}
    {s.lampSala > 0.01 && <pointLight position={[43.2, 2.25, -0.6]} intensity={18 * s.lampSala} distance={9} decay={1.5} color={'#ffcf8a'} />}
    {s.lampBed > 0.01 && <pointLight position={[62.55, 0.95, -1.95]} intensity={9 * s.lampBed} distance={7} decay={1.5} color={'#ffc27a'} />}
    {s.lampBed > 0.01 && <pointLight position={[59.2, 2.3, -0.8]} intensity={7 * s.lampBed} distance={7} decay={1.5} color={'#ffd9a0'} />}
    <MoonSpot from={[36.1, 2.6, -4.2]} to={[37.2, 0, -0.4]} />
    <MoonSpot from={[61.15, 2.7, -4.3]} to={[61.0, 0.4, -1.4]} />
  </group>);
};
const MoonSpot: React.FC<{from: V3; to: V3}> = ({from, to}) => {
  const tg = useMemo(() => new THREE.Object3D(), []); tg.position.set(...to);
  return (<><primitive object={tg} /><spotLight position={from} target={tg} angle={0.55} penumbra={0.9} intensity={9} distance={10} decay={1.4} color={'#8ea6ff'} /></>);
};
