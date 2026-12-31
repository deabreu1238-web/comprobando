// Planes y prueba gratis. Los carga el dueño en su panel; un plan sin precio no se vende.
import { one, q } from './base.js';
const PL0 = [{ id: 'inicial', nombre: 'Inicial', precio: 0, usd: 10, que: ['Los once agentes, con revisor', 'Trabajo de fondo con aviso por mail', 'Anuncios en placa y video', 'Conexión con Meta y Vigía diario', 'Radar, Embudos, Mi método y Clases'] }, { id: 'pro', nombre: 'Pro', precio: 0, usd: 30, que: ['Todo lo del plan Inicial', 'El triple de trabajo de los agentes por mes'] }];
export const leerAj = async (k, d) => { const r = await one('select v from settings where k=$1', [k]); return r ? r.v : d; };
export const ponerAj = (k, v) => v === null ? q('delete from settings where k=$1', [k]) : q('insert into settings(k,v) values($1,$2) on conflict(k) do update set v=excluded.v', [k, JSON.stringify(v)]);
export const planes = () => leerAj('planes', PL0);
export const prueba = () => leerAj('prueba', { dias: 3, usd: 3 });
export const elPlan = async id => (await planes()).find(p => p.id === id);
