/* rellena cualquier forma con textos distintos entre sí */
const PAL = 'mesa patio lluvia perro ventana cocina martes abuela bicicleta tornillo limón escalera guante farol manta río ladrillo sombra tambor pan nieve zapato puente radio'.split(' ');
let k = 0; export const frase = n => Array.from({ length: n }, () => PAL[(k = (k * 7 + 5) % 9973) % PAL.length]).join(' ');
export function llenar(x, c = '') {
  if (Array.isArray(x)) { const m = /entre (\d+) y (\d+)/.exec(x[1] || ''); return Array.from({ length: m ? +m[2] : 2 }, (_, i) => llenar(x[0], c + '#' + i)); }
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([a, b]) => [a, llenar(b, a + (/#\d+/.exec(c) || [''])[0])]));
  const s = String(x), i = +(/#(\d+)/.exec(c) || [0, 0])[1], a = c.split('#')[0];
  if (a === 'precio') return 39900 + i * 30000; if (a === 'costo') return 9000; if (a === 'unidades') return i + 1; if (a === 'n') return i + 1; if (a === 'cumple') return 'si'; if (a === 'fondo') return ['#fff4e2', '#0f3d3a', '#f4f4f4'][i]; if (a === 'tinta') return ['#2b1a10', '#f3efe2', '#1a1a1a'][i]; if (a === 'acento') return ['#e4572e', '#f2b632', '#3b5bdb'][i]; if (['titulos', 'texto'].includes(a) && /letras/.test(s)) return 'Archivo'; if (a === 'trazos') return 'M10 70 Q50 10 90 70 Z';
  if (a === 'guion') return frase(60); if (a === 'escenas' || a === 'pieza_titular' || a === 'titular') return frase(5); if (a === 'boton') return 'Lo quiero'; if (a === 'pieza_bajada') return 'uno|dos|tres|cuatro'; if (a === 'titulo' || a === 'seo_titulo') return frase(3); if (a === 'seo') return frase(8); if (a === 'frenos') return 'Si cuesta más de 20 pesos ' + frase(4); if (a === 'url') return 'https://tienda.com/' + 'abc'[i % 3]; if (a === 'parte') return 50; if (a === 'persona') return /nombre exacto/.test(s) ? 'Persona ' + i % 3 : frase(2); if (s.includes('(solo el número')) return 10;
  if (s.includes(' | ')) { const v = s.split(' | '); return v[i % v.length]; } if (a === 'nombre' && /llamarías/.test(s)) return 'Persona ' + i; if (a === 'texto') return frase(10) + ' {link}'; return frase(6);
}
