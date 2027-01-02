import { build } from 'esbuild'; import fs from 'fs'; import path from 'path';
const S = path.resolve('shim'), R = path.resolve('..');
export const fuentes = new Set();
export const plug = { name: 'x', setup(b) {
  const A = { '@remotion/media-utils': 'media.ts', remotion: 'remotion.tsx', '@remotion/noise': 'noise.ts', '@remotion/paths': 'paths.ts', '@remotion/three': 'three.tsx', '@remotion/motion-blur': 'mblur.tsx' };
  b.onResolve({ filter: /^@?remotion/ }, a => { if (a.path.startsWith('@remotion/google-fonts/')) return { path: a.path.split('/').pop(), namespace: 'gf' }; if (a.path.startsWith('@remotion/transitions')) return { path: S + '/trans.tsx' }; if (A[a.path]) return { path: S + '/' + A[a.path] }; return { errors: [{ text: 'sin reemplazo ' + a.path }] }; });
  b.onLoad({ filter: /.*/, namespace: 'gf' }, a => { const Q = {PressStart2P:'Press Start 2P',JetBrainsMono:'JetBrains Mono',IMFellEnglishSC:'IM Fell English SC',SourceSerif4:'Source Serif 4',Baloo2:'Baloo 2',DMMono:'DM Mono',DMSans:'DM Sans',Jacquard24:'Jacquard 24',IBMPlexMono:'IBM Plex Mono',IBMPlexSans:'IBM Plex Sans',VT323:'VT323',OldStandardTT:'Old Standard TT',CormorantSC:'Cormorant SC',PlayfairDisplaySC:'Playfair Display SC'}, n = Q[a.path] || a.path.replace(/([a-z0-9])([A-Z])/g, '$1 $2'); fuentes.add(n); return { contents: `export const fontFamily=${JSON.stringify("'" + n + "'")};export const loadFont=()=>({fontFamily,fonts:{},unicodeRanges:{},waitUntilDone:()=>Promise.resolve()});export const getInfo=()=>({fontFamily})`, loader: 'js' }; });
  b.onResolve({ filter: /^(react|react-dom|three|@react-three\/fiber|simplex-noise|scheduler|use-sync|zustand|its-fine|buffer|suspend|react-)/ }, a => a.pluginData ? null : b.resolve(a.path, { resolveDir: path.resolve('.'), kind: a.kind, importer: '', pluginData: 1 }));
} };
if (process.argv[1].endsWith('armar1.mjs')) {
const C = JSON.parse(fs.readFileSync(R + '/motion/catalog.json')); const ep = {}; for (const x of C) ep[x.id] = R + '/motion/' + x.file;
const r = await build({ entryPoints: ep, bundle: true, minify: true, format: 'esm', splitting: true, outdir: 'sal/m', metafile: true, plugins: [plug], logLevel: 'error', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' } });
const T = r.metafile.outputs; let n = 0; for (const o in T) n += T[o].bytes; console.log('archivos', Object.keys(T).length, 'KB', n / 1024 | 0); console.log([...fuentes].join('|'));
fs.writeFileSync('sal/meta.json', JSON.stringify(r.metafile));
}
