// ENGINE tool (v2.1): render stills (or a short preview) in a cloud sandbox with a local Chromium, same webpack setup as remotion.config.ts.
// usage: VIDEO=<id> REMOTION_LOOK=full node src/engine/tools/cloud_stills.mjs <outDir> <frames: 0,30,60 | a-b/step> [Preview|Video]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path'; import fs from 'fs'; import webpack from 'webpack';
const [out, spec, id = 'Preview'] = process.argv.slice(2);
const frames = spec.includes('-') ? (() => { const [r, st] = spec.split('/'), [a, b] = r.split('-').map(Number), o = []; for (let f = a; f <= b; f += Number(st || 1)) o.push(f); return o; })() : spec.split(',').map(Number);
fs.mkdirSync(out, {recursive: true});
const v = process.env.VIDEO || '01_example', full = process.env.REMOTION_LOOK === 'full';
const webpackOverride = (c) => {
  const plugins = full ? [...(c.plugins ?? []), new webpack.NormalModuleReplacementPlugin(/(^|\/)chars\/(rig|charparts|faceLight)$/, (r) => { r.request = r.request.replace(/chars\/(rig|charparts|faceLight)$/, 'chars_full/$1'); })] : c.plugins;
  return {...c, plugins, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(process.cwd(), 'src/videos', v)}}};
};
const exe = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), webpackOverride});
const inputProps = {...(process.env.EXP ? {exp: process.env.EXP} : {}), ...(process.env.POSE ? {pose: JSON.parse(fs.readFileSync(process.env.POSE, 'utf8'))} : {})};
const opts = {browserExecutable: exe, chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 600000, inputProps};
const composition = await selectComposition({serveUrl, id, ...opts});
for (const f of frames) {
  const t = Date.now();
  await renderStill({composition, serveUrl, output: path.join(out, `f${String(f).padStart(4, '0')}.png`), frame: f, ...opts});
  console.log('frame', f, ((Date.now() - t) / 1000).toFixed(1) + 's');
}
