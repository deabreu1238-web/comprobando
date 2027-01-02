// Motor de animaciones de la Fábrica: dibuja una pieza en un cuadro exacto y la pasa a un canvas.
import React from 'react'; import { createRoot } from 'react-dom/client'; import { flushSync } from 'react-dom'; import { Ctx, espera, archivos } from 'remotion';
class Red extends React.Component<any, any> { state = { e: null }; static getDerivedStateFromError(e: any) { return { e }; } componentDidCatch(e: any) { this.props.al(e); } render() { return this.state.e ? null : this.props.children; } }
export function abrirReact(raiz: HTMLElement, def: any, props: any, W: number, H: number, D: number) {
  const r = createRoot(raiz); let err: any = null; const P = { ...def.defaultProps, ...props }, C = def.component; espera.n.clear();
  return { async cuadro(f: number) { flushSync(() => r.render(<Red al={(e: any) => { err = e; }}><Ctx.Provider value={{ frame: f, fps: 30, width: W, height: H, durationInFrames: D } as any}><C {...P} /></Ctx.Provider></Red>)); const t0 = performance.now(); while (espera.n.size && !err) { if (performance.now() - t0 > 9000) { espera.n.clear(); break; } await new Promise(s => setTimeout(s, 8)); } if (err) throw err; }, cerrar() { r.unmount(); } };
}
export { archivos };
export * from './captura';
export * from './html';
