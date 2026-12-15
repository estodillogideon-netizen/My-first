// ENGINE kit papertown/fonts (2026-12-15): web fonts for canvas textures (the handwriting). Video.tsx waits for PRELOADS before the first
// frame, and every texture that uses a font is painted lazily (on first use, inside a render), so the font is always there.
import {staticFile} from 'remotion';
import {PRELOADS} from '../../core/preload';
const DONE = new Set<string>();
export function preloadFont(family: string, file: string) {
  if (typeof document === 'undefined' || DONE.has(family)) return; DONE.add(family);
  const f = new FontFace(family, `url(${staticFile(file)})`);
  PRELOADS.push(f.load().then((ff) => { (document.fonts as any).add(ff); }).catch(() => undefined));
}
