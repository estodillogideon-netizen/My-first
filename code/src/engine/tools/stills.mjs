// usage: node stills.mjs <projectDir> <entry> <compId> <outDir> <frames comma> [envVIDEO]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const [dir, entry, id, out, frames] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const webpackOverride = (await import(path.join(dir, 'webpack.mjs'))).default;
const serveUrl = await bundle({entryPoint: path.join(dir, entry), webpackOverride});
const inputProps = process.env.EXP ? {exp: process.env.EXP} : {};   // EXP=noink+nolens ... = look experiment flags (look.ts X / XV)
const opts = {inputProps, browserExecutable: '/usr/bin/google-chrome', chromeMode: 'chrome-for-testing', chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 600000};
const composition = await selectComposition({serveUrl, id, ...opts});
for (const f of frames.split(',').map(Number)) {
  const t = Date.now();
  await renderStill({composition, serveUrl, output: path.join(out, `f${String(f).padStart(4, '0')}.png`), frame: f, ...opts, ...(process.env.LOGS ? {onBrowserLog: (l) => { if (l.type === 'error' || l.type === 'warning' || /THREE/.test(l.text)) console.log('[browser]', l.type, l.text.slice(0, 600)); }} : {})});
  console.log('frame', f, ((Date.now() - t) / 1000).toFixed(1) + 's');
}
fs.rmSync(serveUrl, {recursive: true, force: true});   // (2026-12-09) remove the temp bundle: each one copies public/ (~250 MB) and they filled the disk
