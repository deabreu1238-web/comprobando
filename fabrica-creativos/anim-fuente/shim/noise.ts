import { createNoise2D, createNoise3D, createNoise4D } from 'simplex-noise'; import { random } from './remotion';
const M = new Map<string, any>(), g = (k: string, s: any, f: any) => { const q = k + s; let n = M.get(q); if (!n) { let i = 0; M.set(q, n = f(() => random(q + '-' + i++))); } return n; };
export const noise2D = (s: any, x: number, y: number) => g('2', s, createNoise2D)(x, y), noise3D = (s: any, x: number, y: number, z: number) => g('3', s, createNoise3D)(x, y, z), noise4D = (s: any, x: number, y: number, z: number, w: number) => g('4', s, createNoise4D)(x, y, z, w);
