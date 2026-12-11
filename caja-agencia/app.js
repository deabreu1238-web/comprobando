/* Caja de la agencia: clientes, abonos, cobros, gastos y cobranza.
   Una sola pantalla que se vuelve a dibujar con cada cambio. Los cálculos de deuda viven en calc.js. */
(() => {
  'use strict';
  const C = window.Calc;
  const CFG = window.CAJA_CONFIG || {};
  const DEMO = !CFG.supabaseUrl || !CFG.supabaseAnonKey || /[?&]demo\b/.test(location.search);
  const MARCA = CFG.marca || 'Mi agencia';

  /* ---------- utilidades ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));
  const num = (n) => Number(n) || 0;
  const fmt = (n, mon) => (mon === 'USD' ? 'US$ ' : '$ ') + num(n).toLocaleString('es-AR', { maximumFractionDigits: Math.abs(num(n)) >= 1000 ? 0 : 2 });
  const fmtMulti = (obj) => { const p = Object.entries(obj).filter(([, v]) => Math.abs(v) >= 0.005).map(([m, v]) => fmt(v, m)); return p.length ? p.join(' + ') : fmt(0, S.aj.base); };
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const nomMes = (per, corto) => { const [y, m] = per.split('-').map(Number); const n = MESES[m - 1]; return corto ? n.slice(0, 3) : n + ' ' + y; };
  const fechaCorta = (iso) => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return d + ' ' + MESES[m - 1].slice(0, 3) + (y !== new Date().getFullYear() ? ' ' + y : ''); };
  const hace = (iso) => { if (!iso) return ''; const d = C.diasEntre(iso, S.hoy); return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : 'hace ' + d + ' días'; };
  const iniciales = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  const color = (n) => { let h = 0; for (const ch of String(n)) h = (h * 31 + ch.charCodeAt(0)) % 360; return 'hsl(' + h + ' 52% 46%)'; };
  const av = (c) => '<span class="av" style="background:' + color(c.nombre) + '">' + esc(iniciales(c.nombre)) + '</span>';
  const primerNombre = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const listaY = (arr) => arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' y ' + arr[arr.length - 1];

  const I = (() => {
    const p = {
      home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
      users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
      bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
      list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
      cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
      left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
      x: '<path d="M18 6 6 18M6 6l12 12"/>',
      edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
      trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
      down: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
      up: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
      cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
      minus: '<path d="M5 12h14"/>',
      out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
      pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
      play: '<path d="m6 4 14 8-14 8z"/>',
      copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
      repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    };
    const f = (k) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p[k] + '</svg>';
    f.wa = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.04 21.8h-.01a9.8 9.8 0 0 1-5-1.37l-.36-.21-3.72.98 1-3.63-.24-.37a9.82 9.82 0 0 1 15.27-12.16 9.75 9.75 0 0 1 2.87 6.94c0 5.42-4.41 9.83-9.81 9.83M20.4 3.49A11.8 11.8 0 0 0 12.04 0C5.5 0 .19 5.32.19 11.86c0 2.09.55 4.13 1.59 5.93L.1 24l6.34-1.66a11.83 11.83 0 0 0 5.6 1.43h.01c6.54 0 11.86-5.32 11.86-11.86 0-3.17-1.23-6.15-3.47-8.39"/></svg>';
    return f;
  })();

  /* ---------- estado ---------- */
  const AJ_DEF = {
    base: 'ARS', tcFuente: 'blue', tcManual: 1200, alias: '', diasProximos: 7,
    plantilla: 'Hola {nombre}! ¿Cómo va? Te escribo de {marca} por {detalle}. El saldo pendiente es de {monto}.\n\nTe dejo los datos para transferir:\n{alias}\n\nCuando lo hagas mandame el comprobante por acá. ¡Gracias!',
    categorias: ['Pauta', 'Sueldos', 'Herramientas', 'Comisiones', 'Impuestos', 'Oficina', 'Otros'],
    medios: ['Transferencia', 'Mercado Pago', 'Efectivo', 'USDT', 'Banco'],
  };
  const S = {
    user: null, clientes: [], abonos: [], movs: [], aj: { ...AJ_DEF }, tc: 0, tcTxt: '',
    hoy: C.hoyISO(), mes: C.ym(C.hoyISO()), movMes: C.ym(C.hoyISO()),
    f: { q: '', est: 'activos', movTipo: 'todos', movQ: '' },
  };
  let D = null; // datos derivados

  function derivar() {
    S.hoy = C.hoyISO();
    const base = S.aj.base, tc = S.tc;
    const por = new Map();
    for (const c of S.clientes) {
      const est = C.estadoCliente(c.id, S.abonos, S.movs, S.hoy);
      const deuda = {}, vencido = {}, porVencer = {}, aFavor = {};
      let vencidoB = 0, saldoB = 0, dias = 0, meses = 0, proximo = null, cargos = [];
      for (const [m, e] of Object.entries(est)) {
        if (e.saldo > 0) deuda[m] = e.saldo;
        if (e.vencido > 0) vencido[m] = e.vencido;
        if (e.porVencer > 0) porVencer[m] = e.porVencer;
        if (e.aFavor > 0) aFavor[m] = e.aFavor;
        vencidoB += C.convertir(e.vencido, m, base, tc);
        saldoB += C.convertir(e.saldo, m, base, tc);
        dias = Math.max(dias, e.diasAtraso); meses += e.mesesAdeudados;
        if (e.proximo && (!proximo || e.proximo.vence < proximo.vence)) proximo = e.proximo;
        cargos = cargos.concat(e.cargos);
      }
      const pagos = S.movs.filter((m) => m.tipo === 'ingreso' && m.cliente_id === c.id).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
      const abonosVig = S.abonos.filter((a) => a.cliente_id === c.id && a.frecuencia === 'mensual' && a.desde <= S.hoy && (!a.hasta || a.hasta >= S.hoy));
      const abonoMes = {};
      for (const a of abonosVig) abonoMes[a.moneda] = (abonoMes[a.moneda] || 0) + num(a.monto);
      por.set(c.id, { est, deuda, vencido, porVencer, aFavor, vencidoB, saldoB, dias, meses, proximo, cargos, pagos, ultimoPago: pagos[0] || null, abonoMes, abonosVig });
    }
    const activos = S.clientes.filter((c) => c.estado === 'activo');
    const morosos = S.clientes.filter((c) => por.get(c.id).vencidoB > 0.5);
    D = { por, activos, morosos, mrr: C.mrr(S.clientes, S.abonos, S.hoy, base, tc) };
  }
  const cli = (id) => S.clientes.find((c) => c.id === id);
  const conv = (n, m) => C.convertir(num(n), m, S.aj.base, S.tc);
  const fmtB = (n) => fmt(n, S.aj.base);

  /* ---------- almacenamiento ---------- */
  const TABLA = { clientes: 'caja_clientes', abonos: 'caja_abonos', movs: 'caja_movimientos' };
  const DB = DEMO ? demoDB() : supaDB();

  function supaDB() {
    const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } });
    const ok = ({ data, error }) => { if (error) throw error; return data; };
    const todo = async (t) => {
      const out = [];
      for (let from = 0; ; from += 1000) {
        const rows = ok(await sb.from(t).select('*').order('creado', { ascending: true }).range(from, from + 999));
        out.push(...rows);
        if (rows.length < 1000) break;
      }
      return out;
    };
    return {
      async sesion() { const { data } = await sb.auth.getSession(); return data.session ? data.session.user : null; },
      async login(email, pass) { const r = await sb.auth.signInWithPassword({ email, password: pass }); if (r.error) throw r.error; return r.data.user; },
      async salir() { await sb.auth.signOut(); },
      async cargar() {
        const [clientes, abonos, movs, aj] = await Promise.all([todo(TABLA.clientes), todo(TABLA.abonos), todo(TABLA.movs), sb.from('caja_ajustes').select('datos').maybeSingle().then(ok)]);
        return { clientes, abonos, movs, aj: aj ? aj.datos : null };
      },
      async ins(k, rows) { return ok(await sb.from(TABLA[k]).insert(rows).select()); },
      async upd(k, id, patch) { return ok(await sb.from(TABLA[k]).update(patch).eq('id', id).select().single()); },
      async updMuchos(k, ids, patch) { if (!ids.length) return []; return ok(await sb.from(TABLA[k]).update(patch).in('id', ids).select()); },
      async del(k, id) { ok(await sb.from(TABLA[k]).delete().eq('id', id)); },
      async guardarAj(datos) { ok(await sb.from('caja_ajustes').upsert({ owner: S.user.id, datos, actualizado: new Date().toISOString() })); },
    };
  }

  function demoDB() {
    const KEY = 'caja-agencia-demo-v1';
    let mem = null;
    const leer = () => { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY)); } catch (e) { mem = null; } if (!mem) { mem = semilla(); grabar(); } return mem; };
    const grabar = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* modo privado: queda en memoria */ } };
    const tabla = (k) => leer()[k];
    return {
      async sesion() { return { id: 'demo', email: 'demo@caja' }; },
      async login() { return { id: 'demo', email: 'demo@caja' }; },
      async salir() { localStorage.removeItem(KEY); mem = null; location.reload(); },
      async cargar() { const m = leer(); return JSON.parse(JSON.stringify({ clientes: m.clientes, abonos: m.abonos, movs: m.movs, aj: m.aj })); },
      async ins(k, rows) { const arr = (Array.isArray(rows) ? rows : [rows]).map((r) => ({ id: uid(), creado: new Date().toISOString(), ...r })); tabla(k).push(...arr); grabar(); return JSON.parse(JSON.stringify(arr)); },
      async upd(k, id, patch) { const r = tabla(k).find((x) => x.id === id); Object.assign(r, patch); grabar(); return { ...r }; },
      async updMuchos(k, ids, patch) { const out = []; for (const id of ids) out.push(await this.upd(k, id, patch)); return out; },
      async del(k, id) {
        const m = leer();
        m[k] = m[k].filter((x) => x.id !== id);
        if (k === 'clientes') { m.abonos = m.abonos.filter((a) => a.cliente_id !== id); m.movs.forEach((x) => { if (x.cliente_id === id) x.cliente_id = null; }); }
        grabar();
      },
      async guardarAj(datos) { leer().aj = datos; grabar(); },
    };
  }

  // Datos de ejemplo para el modo demostración, relativos a hoy.
  function semilla() {
    const hoy = C.hoyISO();
    const per = (n) => C.sumarMeses(C.ym(hoy), n);
    const dia = (p, d) => C.vencimiento(p, d);
    const clientes = [], abonos = [], movs = [];
    const lista = [
      ['Lucía Fernández', 'Estudio Nómade', 'Pauta Meta + creativos', 450, 'USD', 5, -7, 'al_dia'],
      ['Martín Gómez', 'Gómez Indumentaria', 'Pauta Meta', 380000, 'ARS', 10, -5, 'debe2'],
      ['Sofía Ramírez', 'Ramírez Deco', 'Panel + pauta', 600, 'USD', 1, -9, 'al_dia'],
      ['Diego Herrera', 'Herrera Motos', 'Pauta Google', 250000, 'ARS', 15, -3, 'debe1'],
      ['Valentina López', 'Vale Beauty', 'Pauta Meta + TikTok', 520, 'USD', 8, -6, 'al_dia'],
      ['Joaquín Pereyra', 'Pereyra Inmobiliaria', 'Pauta Meta', 300, 'USD', 20, -4, 'parcial'],
      ['Camila Torres', 'Torres Fit', 'Creativos', 180000, 'ARS', 5, -2, 'al_dia'],
      ['Nicolás Díaz', 'Díaz Repuestos', 'Pauta Meta', 400, 'USD', 12, -8, 'debe3'],
      ['Agustina Romero', 'Romero Pastelería', 'Panel', 150000, 'ARS', 1, -1, 'al_dia'],
      ['Tomás Acosta', 'Acosta Tech', 'Pauta + landing', 700, 'USD', 3, -5, 'al_dia'],
      ['Florencia Sosa', 'Sosa Joyas', 'Pauta Meta', 280000, 'ARS', 25, -2, 'por_vencer'],
      ['Bruno Medina', 'Medina Café', 'Panel', 120000, 'ARS', 10, -6, 'baja'],
    ];
    for (const [nombre, empresa, servicio, monto, moneda, d, desdeN, perfil] of lista) {
      const c = { id: uid(), nombre, empresa, servicio, whatsapp: '54911' + String(Math.floor(10000000 + Math.random() * 89999999)), email: '', estado: perfil === 'baja' ? 'baja' : 'activo', alta: dia(per(desdeN), d), notas: '', ultimo_aviso: perfil === 'debe2' ? C.vencimiento(C.ym(hoy), 1) : null, creado: new Date().toISOString() };
      clientes.push(c);
      const ab = { id: uid(), cliente_id: c.id, concepto: servicio, monto, moneda, frecuencia: 'mensual', dia: d, desde: c.alta, hasta: perfil === 'baja' ? dia(per(-2), 12) : null, creado: c.creado };
      abonos.push(ab);
      const cargos = C.cargosDeAbono(ab, hoy);
      const sinPagar = { debe1: 1, debe2: 2, debe3: 3, por_vencer: 0 }[perfil] || 0;
      cargos.forEach((cg, i) => {
        const restantes = cargos.length - i;
        if (cg.vence > hoy) return;
        if (restantes <= sinPagar) return;
        const m = perfil === 'parcial' && restantes === 1 ? monto / 2 : monto;
        const f = cg.vence < hoy ? C.vencimiento(cg.periodo, Math.min(28, d + (i % 3))) : hoy;
        movs.push({ id: uid(), tipo: 'ingreso', fecha: f > hoy ? hoy : f, monto: m, moneda, cliente_id: c.id, categoria: '', medio: i % 3 ? 'Transferencia' : 'Mercado Pago', nota: '', fijo: false, creado: c.creado });
      });
    }
    abonos.push({ id: uid(), cliente_id: clientes[9].id, concepto: 'Landing page', monto: 900, moneda: 'USD', frecuencia: 'unico', dia: 1, desde: dia(per(-1), 14), hasta: null, creado: new Date().toISOString() });
    movs.push({ id: uid(), tipo: 'ingreso', fecha: dia(per(-1), 16), monto: 900, moneda: 'USD', cliente_id: clientes[9].id, categoria: '', medio: 'USDT', nota: 'Landing', fijo: false, creado: new Date().toISOString() });
    for (let n = -8; n <= 0; n++) {
      const p = per(n);
      const g = [['Sueldos', 1400000, 'ARS', 5, true], ['Herramientas', 180, 'USD', 3, true], ['Oficina', 220000, 'ARS', 10, true], ['Comisiones', 350000 + 40000 * (n + 8), 'ARS', 12, false], ['Impuestos', 160000, 'ARS', 20, false]];
      for (const [cat, monto, moneda, d, fijo] of g) {
        const f = dia(p, d);
        if (f > hoy) continue;
        movs.push({ id: uid(), tipo: 'gasto', fecha: f, monto, moneda, cliente_id: null, categoria: cat, medio: 'Transferencia', nota: '', fijo, creado: new Date().toISOString() });
      }
    }
    return { clientes, abonos, movs, aj: { ...AJ_DEF, alias: 'Alias: panelpro.cobros · CBU 0000003100000000000000 · Titular: PanelPro' } };
  }

  /* ---------- dólar ---------- */
  async function cargarDolar() {
    const f = S.aj.tcFuente;
    if (f === 'manual') { S.tc = num(S.aj.tcManual); S.tcTxt = 'Dólar manual'; return; }
    const KEY = 'caja-dolar-' + f;
    let c = null;
    try { c = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* sin caché */ }
    if (c && Date.now() - c.t < 30 * 60e3) { S.tc = c.v; S.tcTxt = 'Dólar ' + f + ' ' + fmt(c.v, 'ARS'); return; }
    try {
      const r = await fetch('https://dolarapi.com/v1/dolares/' + f, { cache: 'no-store' });
      const j = await r.json();
      const v = num(j.venta);
      if (!v) throw new Error('sin valor');
      S.tc = v; S.tcTxt = 'Dólar ' + f + ' ' + fmt(v, 'ARS');
      try { localStorage.setItem(KEY, JSON.stringify({ v, t: Date.now() })); } catch (e) { /* ignorar */ }
    } catch (e) {
      S.tc = c ? c.v : num(S.aj.tcManual);
      S.tcTxt = (c ? 'Dólar ' + f + ' (último conocido) ' : 'Dólar manual ') + fmt(S.tc, 'ARS');
    }
  }

  /* ---------- arranque ---------- */
  const root = $('#root');
  aplicarTema();

  async function iniciar() {
    try {
      S.user = await DB.sesion();
      if (!S.user) return pantallaLogin();
      await cargarTodo();
    } catch (e) { pantallaError(e); }
  }

  async function cargarTodo() {
    root.innerHTML = '<div class="loading">Cargando la caja…</div>';
    const d = await DB.cargar();
    S.clientes = d.clientes; S.abonos = d.abonos; S.movs = d.movs;
    S.aj = { ...AJ_DEF, ...(d.aj || {}) };
    await cargarDolar();
    derivar();
    render();
  }

  function pantallaLogin(msg) {
    root.innerHTML = `<div class="login"><form class="card" id="f-login">
      <div class="logo" style="padding:0"><i>${esc(iniciales(MARCA))}</i><div>Caja ${esc(MARCA)}<small>Clientes, cobros y gastos</small></div></div>
      <h1>Entrar</h1>
      <label class="fld"><span>Email</span><input class="inp" name="email" type="email" autocomplete="username" required></label>
      <label class="fld"><span>Contraseña</span><input class="inp" name="pass" type="password" autocomplete="current-password" required></label>
      ${msg ? `<p class="err">${esc(msg)}</p>` : ''}
      <button class="btn btn-p btn-block" style="height:46px">Entrar</button>
      <p class="mut" style="font-size:.8rem">Usá el usuario de Supabase con el que entrás a tus paneles.</p>
    </form></div>`;
    $('#f-login').onsubmit = async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      ev.target.querySelector('button').disabled = true;
      try { S.user = await DB.login(fd.get('email'), fd.get('pass')); await cargarTodo(); }
      catch (e) { pantallaLogin(/invalid/i.test(e.message) ? 'Email o contraseña incorrectos.' : e.message); }
    };
  }

  function pantallaError(e) {
    const falta = /caja_|relation|schema cache|does not exist|42P01|PGRST205/i.test((e && (e.message + ' ' + e.code)) || '');
    root.innerHTML = `<div class="login"><div class="card">
      <h1>${falta ? 'Falta crear las tablas' : 'No se pudo cargar la caja'}</h1>
      ${falta ? `<p>Entrá a Supabase → <b>SQL Editor</b> → <b>New query</b>, pegá todo el archivo <b>supabase.sql</b> y tocá <b>Run</b>. Después recargá esta página.</p>` : `<p class="err">${esc(e && e.message)}</p>`}
      <div style="display:flex;gap:8px"><button class="btn btn-p" onclick="location.reload()">Reintentar</button><button class="btn" id="b-salir">Cerrar sesión</button></div>
    </div></div>`;
    $('#b-salir').onclick = async () => { await DB.salir(); location.reload(); };
  }

  /* ---------- guardado con manejo de errores ---------- */
  async function op(fn, okMsg) {
    try { const r = await fn(); derivar(); render(); if (okMsg) toast(okMsg); return r; }
    catch (e) { console.error(e); toast('No se pudo guardar: ' + (e.message || e)); throw e; }
  }

  /* ---------- navegación ---------- */
  const VISTAS = [['inicio', 'Inicio', 'home'], ['clientes', 'Clientes', 'users'], ['cobranza', 'Cobranza', 'bell'], ['movimientos', 'Movimientos', 'list'], ['ajustes', 'Ajustes', 'cog']];
  const vista = () => { const v = location.hash.replace('#', '').split('/')[0]; return VISTAS.some((x) => x[0] === v) ? v : 'inicio'; };
  window.addEventListener('hashchange', () => {
    const ficha = /^#clientes\/./.test(location.hash);
    if (drawer.open && !ficha) drawer.close();
    if (!(ficha && vista() === 'clientes' && $('#lista-cli'))) { render(); window.scrollTo(0, 0); } else abrirFicha(location.hash.split('/')[1], true);
  });
  let eraMovil = matchMedia('(max-width:760px)').matches;
  window.addEventListener('resize', () => { const m = matchMedia('(max-width:760px)').matches; if (m !== eraMovil) { eraMovil = m; if (D) render(); } });

  function render() {
    if (!D) return;
    const v = vista();
    const nMor = D.morosos.length;
    const nav = VISTAS.map(([k, t, ic]) => `<a href="#${k}" class="${k === v ? 'on' : ''}">${I(ic)}<span>${t}</span>${k === 'cobranza' && nMor ? `<span class="badge">${nMor}</span>` : ''}</a>`).join('');
    const cuerpo = { inicio: vInicio, clientes: vClientes, cobranza: vCobranza, movimientos: vMovimientos, ajustes: vAjustes }[v]();
    root.innerHTML = `${DEMO ? '<div class="demo-bar">Modo demostración: datos de ejemplo guardados solo en este navegador.</div>' : ''}
    <div class="app">
      <aside class="side">
        <div class="logo"><i>${esc(iniciales(MARCA))}</i><div>Caja ${esc(MARCA)}<small>${esc(S.tcTxt)}</small></div></div>
        <nav class="nav">${nav}</nav>
        <div style="display:grid;gap:8px;margin-top:16px;padding:0 4px">
          <button class="btn btn-ok btn-block" data-act="cobro">${I('plus')}Registrar cobro <span class="kbd" style="color:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255,.4)">C</span></button>
          <button class="btn btn-block" data-act="gasto">${I('minus')}Cargar gasto <span class="kbd">G</span></button>
        </div>
        <div class="side-foot"><span>${esc(S.user && S.user.email)}</span></div>
      </aside>
      <div>
        <header class="mob-head"><div class="logo" style="padding:0"><i>${esc(iniciales(MARCA))}</i><div>Caja ${esc(MARCA)}<small>${esc(S.tcTxt)}</small></div></div></header>
        <main class="main">${cuerpo}</main>
      </div>
    </div>
    <nav class="tabbar">${nav}</nav>
    <button class="fab" data-act="menu-nuevo" aria-label="Registrar">${I('plus')}</button>`;
    const id = location.hash.split('/')[1];
    if (v === 'clientes' && id) abrirFicha(id, true);
  }

  /* ---------- INICIO ---------- */
  function vInicio() {
    const per = S.mes, base = S.aj.base;
    const r = C.resumenMes(S.movs, per, base, S.tc);
    const prev = C.resumenMes(S.movs, C.sumarMeses(per, -1), base, S.tc);
    // lo esperado en el mes: cargos con vencimiento en el período
    let esperado = 0;
    for (const [, d] of D.por) for (const cg of d.cargos) if (cg.periodo === per) esperado += conv(cg.monto, cg.moneda);
    const cobradoClientes = S.movs.filter((m) => m.tipo === 'ingreso' && m.cliente_id && C.ym(m.fecha) === per).reduce((s, m) => s + conv(m.monto, m.moneda), 0);
    const pct = esperado > 0 ? Math.min(100, Math.round((cobradoClientes / esperado) * 100)) : 0;
    let vencidoT = 0, porVencerT = 0;
    for (const [, d] of D.por) { vencidoT += d.vencidoB; for (const [m, v] of Object.entries(d.porVencer)) porVencerT += conv(v, m); }
    const delta = (a, b, inv) => { if (!b) return ''; const p = Math.round(((a - b) / Math.abs(b)) * 100); return `<span class="${(p >= 0) !== !!inv ? 'ok' : 'bad'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p)}%</span> vs. ${nomMes(C.sumarMeses(per, -1), true)}`; };
    const esMesActual = per === C.ym(S.hoy);

    const morosos = D.morosos.slice().sort((a, b) => D.por.get(b.id).vencidoB - D.por.get(a.id).vencidoB).slice(0, 6);
    const cats = Object.entries(r.porCategoria).sort((a, b) => b[1] - a[1]);
    const maxCat = cats.length ? cats[0][1] : 1;
    const desde12 = C.sumarMeses(per, -11);
    const top = S.clientes.map((c) => ({ c, v: S.movs.filter((m) => m.tipo === 'ingreso' && m.cliente_id === c.id && C.ym(m.fecha) >= desde12 && C.ym(m.fecha) <= per).reduce((s, m) => s + conv(m.monto, m.moneda), 0) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 5);
    const maxTop = top.length ? top[0].v : 1;
    const ult = S.movs.slice().sort((a, b) => (a.fecha === b.fecha ? (a.creado < b.creado ? 1 : -1) : a.fecha < b.fecha ? 1 : -1)).slice(0, 6);

    return `<div class="top"><h1>Resumen</h1>
      <div class="month"><button class="btn btn-ghost btn-sm btn-ic" data-act="mes" data-d="-1" aria-label="Mes anterior">${I('left')}</button><b>${nomMes(per)}</b><button class="btn btn-ghost btn-sm btn-ic" data-act="mes" data-d="1" aria-label="Mes siguiente" ${esMesActual ? 'disabled' : ''}>${I('right')}</button></div></div>
    <div class="kpis">
      <div class="kpi hero"><span class="k">Ganancia neta · ${nomMes(per)}</span><span class="v num ${r.neto < 0 ? 'bad' : ''}">${fmtB(r.neto)}</span><span class="s">${fmtB(r.ingresos)} entraron − ${fmtB(r.gastos)} salieron · margen ${Math.round(r.margen * 100)}% ${prev.neto ? '· ' + delta(r.neto, prev.neto) : ''}</span></div>
      <div class="kpi"><span class="k">Cobrado</span><span class="v num ok">${fmtB(r.ingresos)}</span><span class="s">${r.cantIngresos} cobros ${prev.ingresos ? '· ' + delta(r.ingresos, prev.ingresos) : ''}</span></div>
      <div class="kpi"><span class="k">Gastos</span><span class="v num">${fmtB(r.gastos)}</span><span class="s">${prev.gastos ? delta(r.gastos, prev.gastos, true) : 'Sin datos del mes anterior'}</span></div>
      <div class="kpi"><span class="k">Deuda vencida</span><span class="v num ${vencidoT > 0.5 ? 'bad' : ''}">${fmtB(vencidoT)}</span><span class="s">${D.morosos.length} cliente${D.morosos.length === 1 ? '' : 's'} con atraso</span></div>
      <div class="kpi"><span class="k">Por cobrar este mes</span><span class="v num">${fmtB(porVencerT)}</span><span class="s">Todavía no vencido</span></div>
      <div class="kpi"><span class="k">Abonos de ${nomMes(per, true)}</span><span class="v num">${pct}%</span><div class="bar-b"><i style="width:${pct}%;background:var(--ok)"></i></div><span class="s">${fmtB(cobradoClientes)} de ${fmtB(esperado)}</span></div>
      <div class="kpi"><span class="k">Ingreso mensual fijo</span><span class="v num">${fmtB(D.mrr)}</span><span class="s">${D.activos.length} clientes activos</span></div>
    </div>
    <div class="grid g2" style="margin-top:14px">
      <section class="card"><div class="card-h"><h2>Últimos 12 meses</h2><div class="legend"><span><i style="background:var(--ok)"></i>Ingresos</span><span><i style="background:var(--bad);opacity:.75"></i>Gastos</span><span><i style="background:var(--brand)"></i>Neto</span></div></div>${grafico(per)}</section>
      <section class="card"><div class="card-h"><h2>Para cobrar ya</h2><a class="btn btn-sm" href="#cobranza">Ver todo</a></div>
        ${morosos.length ? `<div class="list">${morosos.map((c) => { const d = D.por.get(c.id); return `<div class="row"><div><div class="t">${esc(c.nombre)}</div><div class="d">${d.meses} ${d.meses === 1 ? 'cuota' : 'cuotas'} · ${d.dias} días de atraso${c.ultimo_aviso ? ' · avisado ' + hace(c.ultimo_aviso) : ''}</div></div><div class="r"><div class="num bad" style="font-weight:700">${fmtMulti(d.vencido)}</div></div><div class="row-acts">${c.whatsapp ? `<button class="btn btn-wa btn-sm" data-act="wa" data-id="${c.id}">${I.wa}Recordar</button>` : ''}<button class="btn btn-sm" data-act="cobro" data-id="${c.id}">${I('cash')}Cobrar</button></div></div>`; }).join('')}</div>` : `<div class="empty"><b>Nadie te debe nada 🎉</b><span>Todos los abonos vencidos están cobrados.</span></div>`}
      </section>
      <section class="card"><div class="card-h"><h2>En qué se fue la plata</h2><span class="mut num" style="font-size:.85rem">${fmtB(r.gastos)}</span></div>
        ${cats.length ? `<div class="bars">${cats.map(([k, v]) => `<div class="bar"><div class="bar-t"><span>${esc(k)}</span><span class="num">${fmtB(v)} <span class="mut">· ${Math.round((v / r.gastos) * 100)}%</span></span></div><div class="bar-b"><i style="width:${(v / maxCat) * 100}%"></i></div></div>`).join('')}</div>` : '<div class="empty"><span>Sin gastos cargados este mes.</span><button class="btn btn-sm" data-act="gasto">Cargar gasto</button></div>'}
      </section>
      <section class="card"><div class="card-h"><h2>Mejores clientes · 12 meses</h2></div>
        ${top.length ? `<div class="bars">${top.map(({ c, v }) => `<div class="bar" data-act="ficha" data-id="${c.id}" style="cursor:pointer"><div class="bar-t"><span>${esc(c.nombre)}</span><span class="num">${fmtB(v)}</span></div><div class="bar-b"><i style="width:${(v / maxTop) * 100}%;background:var(--ok)"></i></div></div>`).join('')}</div>` : '<div class="empty"><span>Todavía no hay cobros registrados.</span></div>'}
      </section>
    </div>
    <section class="card" style="margin-top:14px"><div class="card-h"><h2>Últimos movimientos</h2><a class="btn btn-sm" href="#movimientos">Ver todos</a></div>${ult.length ? `<div class="list">${ult.map(filaMov).join('')}</div>` : '<div class="empty"><b>Arrancá cargando tus clientes</b><span>Podés pegarlos todos juntos desde una planilla.</span><button class="btn btn-p" data-act="importar">Importar clientes</button></div>'}</section>`;
  }

  function grafico(hasta) {
    const pers = Array.from({ length: 12 }, (_, i) => C.sumarMeses(hasta, i - 11));
    const rs = pers.map((p) => C.resumenMes(S.movs, p, S.aj.base, S.tc));
    const W = 640, H = 220, L = 6, R = 6, T = 12, B = 26;
    const max = Math.max(1, ...rs.map((r) => Math.max(r.ingresos, r.gastos)));
    const min = Math.min(0, ...rs.map((r) => r.neto));
    const y = (v) => T + (H - T - B) * (1 - (v - min) / (max - min));
    const cw = (W - L - R) / 12, bw = Math.max(4, cw * 0.28);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Ingresos y gastos de los últimos 12 meses">`;
    s += `<line class="ax" x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}"/>`;
    rs.forEach((r, i) => {
      const x = L + cw * i;
      if (i === 11) s += `<rect class="cur" x="${x + 2}" y="${T - 6}" width="${cw - 4}" height="${H - T - B + 8}" rx="6"/>`;
      s += `<g><title>${nomMes(pers[i])}: ingresos ${fmtB(r.ingresos)}, gastos ${fmtB(r.gastos)}, neto ${fmtB(r.neto)}</title>`;
      s += `<rect class="gi" x="${x + cw / 2 - bw - 1}" y="${y(r.ingresos)}" width="${bw}" height="${Math.max(0, y(0) - y(r.ingresos))}" rx="2"/>`;
      s += `<rect class="gg" x="${x + cw / 2 + 1}" y="${y(r.gastos)}" width="${bw}" height="${Math.max(0, y(0) - y(r.gastos))}" rx="2"/>`;
      s += `<rect x="${x}" y="0" width="${cw}" height="${H}" fill="transparent"/></g>`;
      s += `<text x="${x + cw / 2}" y="${H - 8}" text-anchor="middle">${nomMes(pers[i], true)}</text>`;
    });
    const pts = rs.map((r, i) => [L + cw * i + cw / 2, y(r.neto)]);
    s += `<polyline class="gn" points="${pts.map((p) => p.join(',')).join(' ')}" vector-effect="non-scaling-stroke"/>`;
    s += '</svg>';
    return s;
  }

  function filaMov(m) {
    const c = m.cliente_id ? cli(m.cliente_id) : null;
    const t = m.tipo === 'ingreso' ? (c ? c.nombre : m.nota || 'Ingreso') : m.categoria || 'Gasto';
    const d = [fechaCorta(m.fecha), m.medio, m.tipo === 'gasto' && c ? c.nombre : '', m.tipo === 'ingreso' && c ? m.nota : m.tipo === 'gasto' ? m.nota : '', m.fijo ? 'Fijo' : ''].filter(Boolean).join(' · ');
    return `<div class="row" data-act="editar-mov" data-id="${m.id}" style="cursor:pointer"><div><div class="t">${esc(t)}</div><div class="d">${esc(d)}</div></div><div class="r num ${m.tipo === 'ingreso' ? 'ok' : ''}" style="font-weight:700">${m.tipo === 'ingreso' ? '+' : '−'} ${fmt(m.monto, m.moneda)}</div></div>`;
  }

  /* ---------- CLIENTES ---------- */
  function clientesFiltrados() {
    const q = S.f.q.trim().toLowerCase();
    let arr = S.clientes.filter((c) => {
      const d = D.por.get(c.id);
      if (S.f.est === 'activos' && c.estado !== 'activo') return false;
      if (S.f.est === 'deuda' && !(d.vencidoB > 0.5)) return false;
      if (S.f.est === 'pausado' && c.estado !== 'pausado') return false;
      if (S.f.est === 'baja' && c.estado !== 'baja') return false;
      if (q && !(c.nombre + ' ' + c.empresa + ' ' + c.servicio + ' ' + c.whatsapp + ' ' + c.email).toLowerCase().includes(q)) return false;
      return true;
    });
    arr.sort((a, b) => D.por.get(b.id).vencidoB - D.por.get(a.id).vencidoB || a.nombre.localeCompare(b.nombre, 'es'));
    return arr;
  }
  function vClientes() {
    const cuenta = (k) => S.clientes.filter((c) => (k === 'activos' ? c.estado === 'activo' : k === 'deuda' ? D.por.get(c.id).vencidoB > 0.5 : k === 'todos' ? true : c.estado === k)).length;
    const segs = [['activos', 'Activos'], ['deuda', 'Con deuda'], ['pausado', 'Pausados'], ['baja', 'Baja'], ['todos', 'Todos']];
    return `<div class="top"><h1>Clientes <span class="mut" style="font-weight:500;font-size:1rem">${S.clientes.length}</span></h1><div class="acts"><button class="btn" data-act="importar">${I('up')}Importar</button><button class="btn btn-p" data-act="cliente">${I('plus')}Nuevo cliente</button></div></div>
    <div class="filters"><label class="search"><span class="sr">Buscar</span>${I('search')}<input class="inp" id="q-cli" placeholder="Buscar por nombre, empresa, servicio o teléfono" value="${esc(S.f.q)}" autocomplete="off"></label>
      <div class="seg" style="overflow-x:auto;max-width:100%">${segs.map(([k, t]) => `<button data-act="f-est" data-k="${k}" class="${S.f.est === k ? 'on' : ''}">${t} <span class="mut">${cuenta(k)}</span></button>`).join('')}</div></div>
    <section class="card" id="lista-cli">${listaClientes()}</section>`;
  }
  function estadoPill(c) {
    return c.estado === 'activo' ? '<span class="pill ok">Activo</span>' : c.estado === 'pausado' ? '<span class="pill warn">Pausado</span>' : '<span class="pill n">Baja</span>';
  }
  function deudaCelda(d) {
    if (d.vencidoB > 0.5) return `<div class="num bad" style="font-weight:700">${fmtMulti(d.vencido)}</div><div class="mut" style="font-size:.76rem">${d.dias} días · ${d.meses} ${d.meses === 1 ? 'cuota' : 'cuotas'}</div>`;
    if (Object.keys(d.porVencer).length) return `<div class="num">${fmtMulti(d.porVencer)}</div><div class="mut" style="font-size:.76rem">vence ${fechaCorta(d.proximo && d.proximo.vence)}</div>`;
    if (Object.keys(d.aFavor).length) return `<span class="pill b">A favor ${fmtMulti(d.aFavor)}</span>`;
    return '<span class="pill ok">Al día</span>';
  }
  function listaClientes() {
    const arr = clientesFiltrados();
    if (!S.clientes.length) return `<div class="empty"><b>Todavía no cargaste clientes</b><span>Copiá las filas de tu planilla (nombre, WhatsApp, servicio, monto, moneda, día de cobro) y pegalas acá.</span><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="btn btn-p" data-act="importar">${I('up')}Importar desde planilla</button><button class="btn" data-act="cliente">Cargar uno</button></div></div>`;
    if (!arr.length) return '<div class="empty"><span>No hay clientes con ese filtro.</span></div>';
    if (eraMovil) return `<div class="list">${arr.map((c) => { const d = D.por.get(c.id); return `<div class="row" data-act="ficha" data-id="${c.id}" style="cursor:pointer;grid-template-columns:auto minmax(0,1fr) auto"><span>${av(c)}</span><div><div class="t">${esc(c.nombre)}</div><div class="d">${esc(c.servicio || c.empresa || '')}${Object.keys(d.abonoMes).length ? ' · ' + fmtMulti(d.abonoMes) + '/mes' : ''}</div></div><div class="r">${deudaCelda(d)}</div></div>`; }).join('')}</div>`;
    return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Estado</th><th class="r">Abono mensual</th><th class="r">Deuda</th><th>Último pago</th><th></th></tr></thead><tbody>
      ${arr.map((c) => { const d = D.por.get(c.id); return `<tr data-act="ficha" data-id="${c.id}"><td><div class="who">${av(c)}<div><b>${esc(c.nombre)}</b><small>${esc([c.empresa, c.servicio].filter(Boolean).join(' · '))}</small></div></div></td><td>${estadoPill(c)}</td><td class="r num">${Object.keys(d.abonoMes).length ? fmtMulti(d.abonoMes) : '<span class="mut">—</span>'}</td><td class="r">${deudaCelda(d)}</td><td>${d.ultimoPago ? `<div class="num">${fmt(d.ultimoPago.monto, d.ultimoPago.moneda)}</div><div class="mut" style="font-size:.76rem">${hace(d.ultimoPago.fecha)}</div>` : '<span class="mut">Nunca</span>'}</td><td class="r" style="white-space:nowrap">${c.whatsapp && d.vencidoB > 0.5 ? `<button class="btn btn-wa btn-sm btn-ic" data-act="wa" data-id="${c.id}" title="Recordar por WhatsApp" aria-label="Recordar por WhatsApp">${I.wa}</button> ` : ''}<button class="btn btn-sm" data-act="cobro" data-id="${c.id}">Cobrar</button></td></tr>`; }).join('')}
    </tbody></table></div>`;
  }

  /* ---------- FICHA DEL CLIENTE ---------- */
  const drawer = $('#drawer');
  function abrirFicha(id, desdeRuta) {
    const c = cli(id);
    if (!c) { if (desdeRuta) history.replaceState(null, '', '#clientes'); return; }
    if (!desdeRuta && vista() === 'clientes' && location.hash !== '#clientes/' + id) history.pushState(null, '', '#clientes/' + id);
    const d = D.por.get(id);
    const totalCobrado = {};
    for (const p of d.pagos) totalCobrado[p.moneda] = (totalCobrado[p.moneda] || 0) + num(p.monto);
    const abs = S.abonos.filter((a) => a.cliente_id === id).sort((a, b) => (a.desde < b.desde ? 1 : -1));
    const cargos = d.cargos.slice().sort((a, b) => (a.vence < b.vence ? 1 : -1));
    const vig = (a) => a.frecuencia === 'unico' ? '' : !a.hasta || a.hasta >= S.hoy ? '<span class="pill ok">Vigente</span>' : '<span class="pill n">Terminado ' + fechaCorta(a.hasta) + '</span>';
    drawer.innerHTML = `<div class="modal">
      <div class="modal-h"><div class="ficha-top">${av(c)}<div><h2>${esc(c.nombre)}</h2><div class="mut" style="font-size:.86rem">${esc([c.empresa, c.servicio].filter(Boolean).join(' · '))} ${estadoPill(c)}</div></div></div><button class="btn btn-ghost btn-ic" data-act="cerrar-ficha" aria-label="Cerrar">${I('x')}</button></div>
      <div class="modal-b">
        <div class="ficha-acts">
          <button class="btn btn-ok" data-act="cobro" data-id="${c.id}">${I('cash')}Registrar cobro</button>
          ${c.whatsapp ? `<button class="btn btn-wa" data-act="wa" data-id="${c.id}">${I.wa}${d.saldoB > 0.5 ? 'Recordar pago' : 'WhatsApp'}</button>` : ''}
          <button class="btn" data-act="cliente" data-id="${c.id}">${I('edit')}Editar</button>
          ${c.estado === 'activo' ? `<button class="btn" data-act="pausar" data-id="${c.id}">${I('pause')}Pausar</button><button class="btn btn-bad" data-act="baja" data-id="${c.id}">Dar de baja</button>` : `<button class="btn" data-act="reactivar" data-id="${c.id}">${I('play')}Reactivar</button>`}
        </div>
        <dl class="stat3">
          <div><dt>Deuda vencida</dt><dd class="${d.vencidoB > 0.5 ? 'bad' : ''}">${fmtMulti(d.vencido)}</dd></div>
          <div><dt>Por vencer</dt><dd>${fmtMulti(d.porVencer)}${Object.keys(d.aFavor).length ? `<div class="ok" style="font-size:.74rem;font-weight:600">A favor ${fmtMulti(d.aFavor)}</div>` : ''}</dd></div>
          <div><dt>Cobrado en total</dt><dd class="ok">${fmtMulti(totalCobrado)}</dd></div>
        </dl>
        <div class="sec"><h3>Qué se le cobra <button class="btn btn-sm" data-act="abono" data-cli="${c.id}">${I('plus')}Agregar</button></h3>
          ${abs.length ? `<div class="list">${abs.map((a) => `<div class="row" data-act="abono" data-id="${a.id}" style="cursor:pointer"><div><div class="t">${esc(a.concepto || (a.frecuencia === 'mensual' ? 'Abono mensual' : 'Pago único'))}</div><div class="d">${a.frecuencia === 'mensual' ? 'Mensual · vence el día ' + a.dia + ' · desde ' + fechaCorta(a.desde) : 'Pago único · ' + fechaCorta(a.desde)}</div></div><div class="r"><div class="num" style="font-weight:700">${fmt(a.monto, a.moneda)}</div>${vig(a)}</div></div>`).join('')}</div>` : '<p class="mut" style="font-size:.88rem;padding:8px 0">Sin abonos. Agregá lo que paga por mes para que la caja calcule la deuda sola.</p>'}
        </div>
        <div class="sec"><h3>Estado de cuenta</h3>
          ${cargos.length ? `<div class="list">${cargos.slice(0, 24).map((cg) => `<div class="row"><div><div class="t">${esc(cg.concepto)} · ${nomMes(cg.periodo)}</div><div class="d">Vence ${fechaCorta(cg.vence)}${cg.pagado > 0 && cg.resta > 0 ? ' · pagó ' + fmt(cg.pagado, cg.moneda) : ''}</div></div><div class="r"><div class="num" style="font-weight:600">${fmt(cg.monto, cg.moneda)}</div>${cg.estado === 'pagado' ? '<span class="pill ok">Pagado</span>' : cg.estado === 'vencido' ? `<span class="pill bad">Debe ${fmt(cg.resta, cg.moneda)}</span>` : `<span class="pill warn">Por vencer</span>`}</div></div>`).join('')}</div>` : '<p class="mut" style="font-size:.88rem;padding:8px 0">Sin cargos todavía.</p>'}
        </div>
        <div class="sec"><h3>Pagos recibidos <span class="mut" style="font-weight:500">${d.pagos.length}</span></h3>
          ${d.pagos.length ? `<div class="list">${d.pagos.map(filaMov).join('')}</div>` : '<p class="mut" style="font-size:.88rem;padding:8px 0">Todavía no registraste pagos.</p>'}
        </div>
        <div class="sec"><h3>Datos</h3><dl class="kv">
          <dt>WhatsApp</dt><dd>${c.whatsapp ? `<a href="https://wa.me/${esc(c.whatsapp)}" target="_blank" rel="noopener">+${esc(c.whatsapp)}</a>` : '<span class="mut">—</span>'}</dd>
          <dt>Email</dt><dd>${esc(c.email) || '<span class="mut">—</span>'}</dd>
          <dt>Cliente desde</dt><dd>${fechaCorta(c.alta)}</dd>
          <dt>Último aviso</dt><dd>${c.ultimo_aviso ? fechaCorta(c.ultimo_aviso) + ' (' + hace(c.ultimo_aviso) + ')' : '<span class="mut">Nunca</span>'}</dd>
          ${c.notas ? `<dt>Notas</dt><dd style="white-space:pre-wrap">${esc(c.notas)}</dd>` : ''}
        </dl></div>
        <div class="sec" style="margin-top:28px"><button class="btn btn-ghost btn-sm btn-bad" data-act="borrar-cliente" data-id="${c.id}">${I('trash')}Eliminar cliente</button></div>
      </div></div>`;
    if (!drawer.open) drawer.showModal();
  }
  drawer.addEventListener('close', () => { if (/^#clientes\//.test(location.hash)) history.replaceState(null, '', '#clientes'); });
  drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });
  const refrescarFicha = () => { const m = location.hash.match(/^#clientes\/(.+)$/); if (drawer.open && m) abrirFicha(m[1], true); };

  /* ---------- COBRANZA ---------- */
  function datosAviso(c) {
    const d = D.por.get(c.id);
    const pend = d.cargos.filter((cg) => cg.resta > 0 && cg.estado === 'vencido');
    const lista = pend.length ? pend : d.cargos.filter((cg) => cg.resta > 0);
    const meses = [...new Set(lista.map((cg) => nomMes(cg.periodo).split(' ')[0]))];
    const montos = {};
    for (const cg of lista) montos[cg.moneda] = (montos[cg.moneda] || 0) + cg.resta;
    return {
      nombre: primerNombre(c.nombre), marca: MARCA, monto: fmtMulti(montos),
      detalle: meses.length ? (meses.length === 1 ? 'el abono de ' + meses[0] : 'los abonos de ' + listaY(meses)) : 'tu cuenta',
      alias: S.aj.alias || '', dias: String(d.dias), servicio: c.servicio || '',
    };
  }
  function vCobranza() {
    const prox = S.aj.diasProximos || 7;
    const vencidos = D.morosos.slice().sort((a, b) => D.por.get(b.id).dias - D.por.get(a.id).dias || D.por.get(b.id).vencidoB - D.por.get(a.id).vencidoB);
    const limite = (() => { const t = new Date(S.hoy + 'T12:00:00'); t.setDate(t.getDate() + prox); return C.hoyISO(t); })();
    const proximos = S.clientes.filter((c) => { const d = D.por.get(c.id); return !(d.vencidoB > 0.5) && d.proximo && d.proximo.vence <= limite; }).sort((a, b) => (D.por.get(a.id).proximo.vence < D.por.get(b.id).proximo.vence ? -1 : 1));
    const totalV = vencidos.reduce((s, c) => s + D.por.get(c.id).vencidoB, 0);
    const totalP = proximos.reduce((s, c) => s + conv(D.por.get(c.id).proximo.resta, D.por.get(c.id).proximo.moneda), 0);
    const avisadosHoy = S.clientes.filter((c) => c.ultimo_aviso === S.hoy).length;
    const item = (c, tipo) => {
      const d = D.por.get(c.id);
      const sub = tipo === 'v' ? `${d.meses} ${d.meses === 1 ? 'cuota' : 'cuotas'} · <b class="${d.dias > 30 ? 'bad' : 'warn'}">${d.dias} días de atraso</b>` : `Vence ${fechaCorta(d.proximo.vence)} · ${esc(d.proximo.concepto)}`;
      const avisado = c.ultimo_aviso ? `<span class="pill ${c.ultimo_aviso === S.hoy ? 'b' : 'n'}">Avisado ${hace(c.ultimo_aviso)}</span>` : '<span class="pill n">Sin avisar</span>';
      return `<div class="cob-item"><div class="who" style="cursor:pointer" data-act="ficha" data-id="${c.id}">${av(c)}<div><b>${esc(c.nombre)}</b><small>${sub}</small><div style="margin-top:4px">${avisado}</div></div></div>
        <div style="display:grid;gap:8px;justify-items:end"><div class="amt num ${tipo === 'v' ? 'bad' : ''}">${tipo === 'v' ? fmtMulti(d.vencido) : fmt(d.proximo.resta, d.proximo.moneda)}</div>
        <div class="acts">${c.whatsapp ? `<button class="btn btn-wa btn-sm" data-act="wa" data-id="${c.id}">${I.wa}Recordar</button>` : `<button class="btn btn-sm" data-act="cliente" data-id="${c.id}" title="Cargá el WhatsApp para poder avisarle">Sin WhatsApp</button>`}<button class="btn btn-sm" data-act="cobro" data-id="${c.id}">${I('cash')}Cobrar</button></div></div></div>`;
    };
    return `<div class="top"><h1>Cobranza</h1><div class="acts"><a class="btn" href="#ajustes">Editar mensaje</a></div></div>
    <div class="kpis" style="margin-bottom:18px">
      <div class="kpi"><span class="k">Vencido</span><span class="v num ${totalV > 0.5 ? 'bad' : ''}">${fmtB(totalV)}</span><span class="s">${vencidos.length} clientes</span></div>
      <div class="kpi"><span class="k">Vence en ${prox} días</span><span class="v num">${fmtB(totalP)}</span><span class="s">${proximos.length} clientes</span></div>
      <div class="kpi"><span class="k">Avisados hoy</span><span class="v num">${avisadosHoy}</span><span class="s">de ${vencidos.length + proximos.length}</span></div>
      <div class="kpi"><span class="k">Atraso promedio</span><span class="v num">${vencidos.length ? Math.round(vencidos.reduce((s, c) => s + D.por.get(c.id).dias, 0) / vencidos.length) : 0} días</span><span class="s">entre los que deben</span></div>
    </div>
    <div class="cob">
      <div class="cob-h"><h2>Vencidos</h2><span class="mut">${vencidos.length}</span></div>
      ${vencidos.length ? vencidos.map((c) => item(c, 'v')).join('') : '<div class="card empty"><b>Sin deudas vencidas 🎉</b><span>Cuando a alguien se le pase la fecha de cobro, aparece acá.</span></div>'}
      <div class="cob-h" style="margin-top:14px"><h2>Vencen en los próximos ${prox} días</h2><span class="mut">${proximos.length}</span></div>
      ${proximos.length ? proximos.map((c) => item(c, 'p')).join('') : '<div class="card empty"><span>No hay vencimientos en los próximos días.</span></div>'}
    </div>`;
  }

  async function avisarWA(id) {
    const c = cli(id);
    if (!c || !c.whatsapp) return toast('Este cliente no tiene WhatsApp cargado.');
    const d = D.por.get(id);
    const txt = d.saldoB > 0.5 ? C.plantilla(S.aj.plantilla, datosAviso(c)).replace(/\n{3,}/g, '\n\n') : 'Hola ' + primerNombre(c.nombre) + '!';
    window.open('https://wa.me/' + c.whatsapp + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    if (d.saldoB > 0.5 && c.ultimo_aviso !== S.hoy) {
      try { const r = await DB.upd('clientes', id, { ultimo_aviso: S.hoy }); Object.assign(c, r); derivar(); render(); refrescarFicha(); } catch (e) { console.error(e); }
    }
  }

  /* ---------- MOVIMIENTOS ---------- */
  function movsFiltrados() {
    const q = S.f.movQ.trim().toLowerCase();
    return S.movs.filter((m) => {
      if (C.ym(m.fecha) !== S.movMes) return false;
      if (S.f.movTipo === 'ingreso' && m.tipo !== 'ingreso') return false;
      if (S.f.movTipo === 'gasto' && m.tipo !== 'gasto') return false;
      if (q) { const c = m.cliente_id ? cli(m.cliente_id) : null; if (!((c ? c.nombre : '') + ' ' + m.categoria + ' ' + m.medio + ' ' + m.nota + ' ' + m.monto).toLowerCase().includes(q)) return false; }
      return true;
    }).sort((a, b) => (a.fecha === b.fecha ? (a.creado < b.creado ? 1 : -1) : a.fecha < b.fecha ? 1 : -1));
  }
  function fijosPendientes() {
    const ant = C.sumarMeses(S.movMes, -1);
    const fijosAnt = S.movs.filter((m) => m.tipo === 'gasto' && m.fijo && C.ym(m.fecha) === ant);
    const yaEste = S.movs.filter((m) => m.tipo === 'gasto' && m.fijo && C.ym(m.fecha) === S.movMes);
    return fijosAnt.filter((f) => !yaEste.some((y) => y.categoria === f.categoria && y.nota === f.nota && y.moneda === f.moneda));
  }
  function vMovimientos() {
    const r = C.resumenMes(S.movs, S.movMes, S.aj.base, S.tc);
    const pend = fijosPendientes();
    const esMesActual = S.movMes === C.ym(S.hoy);
    return `<div class="top"><h1>Movimientos</h1><div class="acts"><button class="btn" data-act="csv">${I('down')}Exportar</button><button class="btn" data-act="gasto">${I('minus')}Gasto</button><button class="btn btn-ok" data-act="cobro">${I('plus')}Cobro</button></div></div>
    <div class="filters"><div class="month"><button class="btn btn-ghost btn-sm btn-ic" data-act="movmes" data-d="-1" aria-label="Mes anterior">${I('left')}</button><b>${nomMes(S.movMes)}</b><button class="btn btn-ghost btn-sm btn-ic" data-act="movmes" data-d="1" aria-label="Mes siguiente" ${esMesActual ? 'disabled' : ''}>${I('right')}</button></div>
      <div class="seg">${[['todos', 'Todo'], ['ingreso', 'Ingresos'], ['gasto', 'Gastos']].map(([k, t]) => `<button data-act="f-mov" data-k="${k}" class="${S.f.movTipo === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <label class="search"><span class="sr">Buscar</span>${I('search')}<input class="inp" id="q-mov" placeholder="Buscar cliente, categoría, nota…" value="${esc(S.f.movQ)}" autocomplete="off"></label></div>
    ${pend.length ? `<div class="hint" style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:14px"><span>Tenés <b>${pend.length} gastos fijos</b> de ${nomMes(C.sumarMeses(S.movMes, -1), true)} que todavía no cargaste en ${nomMes(S.movMes, true)}.</span><button class="btn btn-sm btn-p" data-act="fijos">${I('repeat')}Cargarlos</button></div>` : ''}
    <div class="kpis" style="margin-bottom:14px">
      <div class="kpi"><span class="k">Entró</span><span class="v num ok">${fmtB(r.ingresos)}</span><span class="s">${Object.entries(r.porMoneda).filter(([, v]) => v.ingresos).map(([m, v]) => fmt(v.ingresos, m)).join(' · ') || '—'}</span></div>
      <div class="kpi"><span class="k">Salió</span><span class="v num">${fmtB(r.gastos)}</span><span class="s">${Object.entries(r.porMoneda).filter(([, v]) => v.gastos).map(([m, v]) => fmt(v.gastos, m)).join(' · ') || '—'}</span></div>
      <div class="kpi"><span class="k">Neto</span><span class="v num ${r.neto < 0 ? 'bad' : ''}">${fmtB(r.neto)}</span><span class="s">margen ${Math.round(r.margen * 100)}%</span></div>
      <div class="kpi"><span class="k">Por medio de pago</span><span class="s" style="font-size:.82rem;line-height:1.6">${Object.entries(r.porMedio).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(k)}: <b class="num">${fmtB(v)}</b>`).join('<br>') || '—'}</span></div>
    </div>
    <section class="card" id="lista-mov">${listaMovs()}</section>`;
  }
  function listaMovs() {
    const arr = movsFiltrados();
    if (!arr.length) return `<div class="empty"><span>No hay movimientos en ${nomMes(S.movMes)}${S.f.movQ ? ' con esa búsqueda' : ''}.</span></div>`;
    return `<div class="list">${arr.map(filaMov).join('')}</div>`;
  }
  function exportarCSV() {
    const arr = movsFiltrados();
    const fila = (v) => v.map((x) => { const s = String(x == null ? '' : x); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';');
    const out = [fila(['Fecha', 'Tipo', 'Cliente', 'Categoría', 'Medio', 'Moneda', 'Monto', 'Nota', 'Fijo'])];
    for (const m of arr) { const c = m.cliente_id ? cli(m.cliente_id) : null; out.push(fila([m.fecha, m.tipo, c ? c.nombre : '', m.categoria, m.medio, m.moneda, String(m.monto).replace('.', ','), m.nota, m.fijo ? 'sí' : ''])); }
    descargar('movimientos-' + S.movMes + '.csv', '﻿' + out.join('\r\n'), 'text/csv');
  }
  function descargar(nombre, contenido, tipo) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([contenido], { type: tipo + ';charset=utf-8' }));
    a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /* ---------- AJUSTES ---------- */
  function vAjustes() {
    const a = S.aj;
    const tema = (() => { try { return localStorage.getItem('caja-tema') || 'auto'; } catch (e) { return 'auto'; } })();
    return `<div class="top"><h1>Ajustes</h1></div>
    <form class="grid g2" id="f-aj">
      <section class="card form"><h2 style="font-size:1rem">Moneda y dólar</h2>
        <label class="fld"><span>Ver los totales en</span><select class="inp" name="base"><option value="ARS" ${a.base === 'ARS' ? 'selected' : ''}>Pesos (ARS)</option><option value="USD" ${a.base === 'USD' ? 'selected' : ''}>Dólares (USD)</option></select><small>Cada cobro y gasto se guarda en su moneda. Los totales se pasan a esta moneda con el dólar de abajo.</small></label>
        <label class="fld"><span>Dólar para convertir</span><select class="inp" name="tcFuente">${[['blue', 'Blue (automático)'], ['oficial', 'Oficial (automático)'], ['bolsa', 'MEP (automático)'], ['cripto', 'Cripto (automático)'], ['manual', 'Lo pongo yo']].map(([k, t]) => `<option value="${k}" ${a.tcFuente === k ? 'selected' : ''}>${t}</option>`).join('')}</select><small>Hoy: ${esc(S.tcTxt)}</small></label>
        <label class="fld"><span>Dólar manual (pesos por dólar)</span><input class="inp" name="tcManual" inputmode="decimal" value="${esc(a.tcManual)}"><small>Se usa si elegís "Lo pongo yo" o si no hay internet para traer la cotización.</small></label>
      </section>
      <section class="card form"><h2 style="font-size:1rem">Mensaje de cobro por WhatsApp</h2>
        <label class="fld"><span>Mensaje</span><textarea class="inp" name="plantilla" rows="7">${esc(a.plantilla)}</textarea><small>Variables: {nombre} {monto} {detalle} {alias} {dias} {servicio} {marca}</small></label>
        <label class="fld"><span>Datos para transferir ({alias})</span><textarea class="inp" name="alias" rows="3" placeholder="Alias, CBU, titular, wallet USDT…">${esc(a.alias)}</textarea></label>
        <div class="hint" id="aj-prev" style="white-space:pre-wrap"></div>
        <label class="fld"><span>Avisar vencimientos con cuántos días de anticipación</span><input class="inp" name="diasProximos" type="number" min="1" max="31" value="${esc(a.diasProximos)}"></label>
      </section>
      <section class="card form"><h2 style="font-size:1rem">Listas</h2>
        <label class="fld"><span>Categorías de gasto</span><input class="inp" name="categorias" value="${esc(a.categorias.join(', '))}"><small>Separadas por coma.</small></label>
        <label class="fld"><span>Medios de pago</span><input class="inp" name="medios" value="${esc(a.medios.join(', '))}"><small>Separados por coma.</small></label>
        <label class="fld"><span>Tema</span><select class="inp" id="aj-tema"><option value="auto" ${tema === 'auto' ? 'selected' : ''}>Automático</option><option value="light" ${tema === 'light' ? 'selected' : ''}>Claro</option><option value="dark" ${tema === 'dark' ? 'selected' : ''}>Oscuro</option></select></label>
        <button class="btn btn-p">Guardar ajustes</button>
      </section>
      <section class="card form"><h2 style="font-size:1rem">Respaldo y sesión</h2>
        <p class="mut" style="font-size:.88rem">Bajá una copia de todo (clientes, abonos, movimientos) cuando quieras.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" data-act="backup">${I('down')}Copia completa (JSON)</button><button type="button" class="btn" data-act="csv-clientes">${I('down')}Clientes (Excel)</button></div>
        <p class="mut" style="font-size:.88rem;margin-top:8px">Sesión: ${esc(S.user && S.user.email)}</p>
        <div><button type="button" class="btn" data-act="salir">${I('out')}${DEMO ? 'Borrar datos de ejemplo' : 'Cerrar sesión'}</button></div>
      </section>
    </form>`;
  }
  function previewAj() {
    const f = $('#f-aj'); if (!f) return;
    const c = D.morosos[0] || S.clientes[0] || { id: '-', nombre: 'Juan Pérez', servicio: '' };
    const dat = D.por.has(c.id) ? datosAviso(c) : { nombre: 'Juan', marca: MARCA, monto: fmt(150000, 'ARS'), detalle: 'el abono de noviembre', alias: '', dias: '12', servicio: '' };
    dat.alias = f.alias.value;
    $('#aj-prev').textContent = 'Vista previa: ' + C.plantilla(f.plantilla.value, dat);
  }
  function aplicarTema() {
    let t = 'auto'; try { t = localStorage.getItem('caja-tema') || 'auto'; } catch (e) { /* ignorar */ }
    if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
  }

  /* ---------- MODALES ---------- */
  const dlg = $('#dlg');
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  function modal(titulo, cuerpo, pie, onOpen) {
    dlg.innerHTML = `<form class="modal" id="mform" novalidate><div class="modal-h"><h2>${titulo}</h2><button type="button" class="btn btn-ghost btn-ic" data-act="cerrar" aria-label="Cerrar">${I('x')}</button></div><div class="modal-b form">${cuerpo}</div><div class="modal-f">${pie}</div></form>`;
    if (!dlg.open) dlg.showModal();
    const f = $('#mform');
    if (onOpen) onOpen(f);
    const first = f.querySelector('[autofocus]');
    if (first && !matchMedia('(max-width:640px)').matches) setTimeout(() => first.focus(), 30);
    return f;
  }
  function confirmar(msg, si = 'Sí, seguir', peligro) {
    return new Promise((res) => {
      const f = modal('¿Seguro?', `<p>${msg}</p>`, `<button type="button" class="btn" data-act="cerrar">Cancelar</button><button class="btn ${peligro ? 'btn-p' : 'btn-p'}" style="${peligro ? 'background:var(--bad)' : ''}">${si}</button>`);
      let ok = false;
      f.onsubmit = (e) => { e.preventDefault(); ok = true; dlg.close(); };
      dlg.addEventListener('close', () => res(ok), { once: true });
    });
  }
  const opts = (arr, sel) => arr.map((x) => `<option ${x === sel ? 'selected' : ''}>${esc(x)}</option>`).join('');
  const optsClientes = (sel, vacio) => `<option value="">${vacio}</option>` + S.clientes.slice().sort((a, b) => (a.estado === 'baja') - (b.estado === 'baja') || a.nombre.localeCompare(b.nombre, 'es')).map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.nombre)}${c.estado === 'baja' ? ' (baja)' : ''}</option>`).join('');
  const moneySel = (m) => `<select class="inp" name="moneda"><option ${m === 'ARS' ? 'selected' : ''}>ARS</option><option ${m === 'USD' ? 'selected' : ''}>USD</option></select>`;
  const chipsMedio = (sel) => `<div class="fld"><span>Medio</span><input type="hidden" name="medio" value="${esc(sel || '')}"><div class="chips" data-chips="medio">${S.aj.medios.map((m) => `<button type="button" class="${m === sel ? 'on' : ''}" data-v="${esc(m)}">${esc(m)}</button>`).join('')}</div></div>`;
  function bindChips(f) {
    $$('[data-chips]', f).forEach((g) => g.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]'); if (!b) return;
      const inp = f.elements[g.dataset.chips];
      const on = !b.classList.contains('on');
      $$('button', g).forEach((x) => x.classList.remove('on'));
      if (on) b.classList.add('on');
      inp.value = on ? b.dataset.v : '';
    }));
  }
  const ultimoMedio = () => { const m = S.movs.slice().sort((a, b) => (a.creado < b.creado ? 1 : -1)).find((x) => x.tipo === 'ingreso' && x.medio); return m ? m.medio : S.aj.medios[0]; };

  /* Cobro o gasto, nuevo o existente. */
  function modalMov(tipo, pre = {}, existente = null) {
    const m = existente || {};
    const esIng = tipo === 'ingreso';
    const cid = m.cliente_id || pre.cliente_id || '';
    const mon = m.moneda || pre.moneda || (cid && Object.keys(D.por.get(cid).deuda)[0]) || (esIng ? 'USD' : 'ARS');
    const f = modal(existente ? (esIng ? 'Editar cobro' : 'Editar gasto') : esIng ? 'Registrar cobro' : 'Cargar gasto', `
      ${esIng ? `<label class="fld"><span>Cliente</span><select class="inp" name="cliente_id">${optsClientes(cid, 'Sin cliente (otro ingreso)')}</select></label><div id="sug"></div>` : ''}
      <div class="fld"><span>Monto</span><div class="money">${moneySel(mon)}<input class="inp big" name="monto" inputmode="decimal" placeholder="0" value="${m.monto != null ? esc(m.monto) : pre.monto ? esc(pre.monto) : ''}" autofocus required autocomplete="off"></div></div>
      ${!esIng ? `<div class="fld"><span>Categoría</span><input type="hidden" name="categoria" value="${esc(m.categoria || '')}"><div class="chips" data-chips="categoria">${S.aj.categorias.map((k) => `<button type="button" class="${k === m.categoria ? 'on' : ''}" data-v="${esc(k)}">${esc(k)}</button>`).join('')}</div></div>` : ''}
      <div class="frow"><label class="fld"><span>Fecha</span><input class="inp" type="date" name="fecha" value="${esc(m.fecha || S.hoy)}" max="${C.sumarMeses(C.ym(S.hoy), 12)}-28" required></label></div>
      ${chipsMedio(m.medio != null ? m.medio : esIng ? ultimoMedio() : '')}
      ${!esIng ? `<label class="fld"><span>Cliente (opcional)</span><select class="inp" name="cliente_id">${optsClientes(cid, 'No es de un cliente')}</select><small>Si el gasto es por un cliente (por ejemplo, su pauta), queda en su cuenta.</small></label>` : ''}
      <label class="fld"><span>Nota</span><input class="inp" name="nota" value="${esc(m.nota || '')}" placeholder="${esIng ? 'Ej: transferencia de noviembre' : 'Ej: Canva, sueldo de Juli…'}" autocomplete="off"></label>
      ${!esIng ? `<label class="check"><input type="checkbox" name="fijo" ${m.fijo ? 'checked' : ''}><span>Es un gasto fijo de todos los meses<br><small class="mut">Te va a ofrecer cargarlo de nuevo el mes que viene con un toque.</small></span></label>` : ''}
    `, `${existente ? `<button type="button" class="btn btn-ghost btn-bad sp" data-act="borrar-mov" data-id="${m.id}">${I('trash')}Borrar</button>` : ''}<button type="button" class="btn" data-act="cerrar">Cancelar</button><button class="btn ${esIng ? 'btn-ok' : 'btn-p'}">${existente ? 'Guardar' : esIng ? 'Registrar cobro' : 'Cargar gasto'}</button>`, bindChips);

    if (esIng) {
      const sug = () => {
        const id = f.cliente_id.value;
        const box = $('#sug', f);
        if (!id) { box.innerHTML = ''; return; }
        const d = D.por.get(id);
        const chips = [];
        for (const [mo, v] of Object.entries(d.vencido)) chips.push([`Deuda vencida ${fmt(v, mo)}`, v, mo]);
        for (const [mo, v] of Object.entries(d.deuda)) if (v !== d.vencido[mo]) chips.push([`Todo lo pendiente ${fmt(v, mo)}`, v, mo]);
        for (const [mo, v] of Object.entries(d.abonoMes)) chips.push([`Un abono ${fmt(v, mo)}`, v, mo]);
        const vistos = new Set();
        box.innerHTML = chips.length ? `<div class="chips">${chips.filter(([t]) => !vistos.has(t) && vistos.add(t)).map(([t, v, mo]) => `<button type="button" data-monto="${v}" data-mon="${mo}">${esc(t)}</button>`).join('')}</div>` : `<p class="mut" style="font-size:.82rem">${Object.keys(d.aFavor).length ? 'Tiene saldo a favor: ' + fmtMulti(d.aFavor) : 'Está al día.'}</p>`;
      };
      f.cliente_id.addEventListener('change', () => { sug(); const d = f.cliente_id.value && D.por.get(f.cliente_id.value); const mo = d && (Object.keys(d.vencido)[0] || Object.keys(d.abonoMes)[0]); if (mo) f.moneda.value = mo; });
      $('#sug', f).addEventListener('click', (e) => { const b = e.target.closest('[data-monto]'); if (!b) return; f.monto.value = String(b.dataset.monto).replace('.', ','); f.moneda.value = b.dataset.mon; $$('#sug button', f).forEach((x) => x.classList.toggle('on', x === b)); });
      sug();
    }
    f.onsubmit = async (e) => {
      e.preventDefault();
      const monto = C.parseMonto(f.monto.value);
      if (!(monto > 0)) { f.monto.focus(); return toast('Poné un monto mayor a cero.'); }
      if (!f.fecha.value) return toast('Falta la fecha.');
      const row = { tipo, monto, moneda: f.moneda.value, fecha: f.fecha.value, medio: f.medio.value, nota: f.nota.value.trim(), cliente_id: f.cliente_id.value || null, categoria: esIng ? '' : f.categoria.value || 'Otros', fijo: !esIng && f.fijo.checked };
      f.querySelector('.modal-f .btn:last-child').disabled = true;
      try {
        await op(async () => {
          if (existente) { const r = await DB.upd('movs', existente.id, row); Object.assign(existente, r); }
          else { const [r] = await DB.ins('movs', row); S.movs.push(r); }
        }, existente ? 'Guardado' : esIng ? 'Cobro registrado: ' + fmt(monto, row.moneda) : 'Gasto cargado');
        dlg.close(); refrescarFicha();
      } catch (err) { f.querySelector('.modal-f .btn:last-child').disabled = false; }
    };
  }

  async function borrarMov(id) {
    const m = S.movs.find((x) => x.id === id); if (!m) return;
    dlg.close();
    await op(async () => { await DB.del('movs', id); S.movs = S.movs.filter((x) => x.id !== id); });
    refrescarFicha();
    toast((m.tipo === 'ingreso' ? 'Cobro' : 'Gasto') + ' borrado', 'Deshacer', async () => {
      const { id: _i, creado: _c, owner: _o, ...resto } = m;
      await op(async () => { const [r] = await DB.ins('movs', resto); S.movs.push(r); }, 'Recuperado');
      refrescarFicha();
    });
  }

  /* Cliente nuevo o edición. El nuevo trae su primer abono. */
  function modalCliente(id) {
    const c = id ? cli(id) : null;
    const f = modal(c ? 'Editar cliente' : 'Nuevo cliente', `
      <label class="fld"><span>Nombre *</span><input class="inp" name="nombre" value="${esc(c ? c.nombre : '')}" required autofocus autocomplete="off"></label>
      <div class="frow"><label class="fld"><span>Empresa / marca</span><input class="inp" name="empresa" value="${esc(c ? c.empresa : '')}" autocomplete="off"></label><label class="fld"><span>Servicio</span><input class="inp" name="servicio" value="${esc(c ? c.servicio : '')}" placeholder="Pauta Meta, panel…" list="dl-serv" autocomplete="off"><datalist id="dl-serv">${[...new Set(S.clientes.map((x) => x.servicio).filter(Boolean))].map((s) => `<option value="${esc(s)}">`).join('')}</datalist></label></div>
      <div class="frow"><label class="fld"><span>WhatsApp</span><input class="inp" name="whatsapp" inputmode="tel" value="${esc(c ? c.whatsapp : '')}" placeholder="5491122334455"><small>Con 54 9 y la característica, sin + ni espacios.</small></label><label class="fld"><span>Email</span><input class="inp" name="email" type="email" value="${esc(c ? c.email : '')}"></label></div>
      <label class="fld"><span>Cliente desde</span><input class="inp" type="date" name="alta" value="${esc(c ? c.alta : S.hoy)}" required></label>
      ${!c ? `<div class="hint">Lo que paga por mes. Si lo dejás vacío, lo podés agregar después.</div>
      <div class="fld"><span>Abono mensual</span><div class="money">${moneySel('USD')}<input class="inp big" name="monto" inputmode="decimal" placeholder="0" autocomplete="off"></div></div>
      <div class="frow"><label class="fld"><span>Día de cobro</span><input class="inp" type="number" name="dia" min="1" max="31" value="${Number(S.hoy.slice(8, 10))}"></label><label class="fld"><span>Empieza a cobrarse</span><input class="inp" type="date" name="desde" value="${S.hoy}"></label></div>
      <label class="check"><input type="checkbox" name="pagoPrimero"><span>Ya pagó el primer mes</span></label>` : ''}
      <label class="fld"><span>Notas</span><textarea class="inp" name="notas" rows="2">${esc(c ? c.notas : '')}</textarea></label>
    `, `<button type="button" class="btn" data-act="cerrar">Cancelar</button><button class="btn btn-p">${c ? 'Guardar' : 'Crear cliente'}</button>`);
    if (!c) f.alta.addEventListener('change', () => { f.desde.value = f.alta.value; f.dia.value = Number(f.alta.value.slice(8, 10)) || 1; });
    f.onsubmit = async (e) => {
      e.preventDefault();
      const nombre = f.nombre.value.trim();
      if (!nombre) { f.nombre.focus(); return toast('Falta el nombre.'); }
      const row = { nombre, empresa: f.empresa.value.trim(), servicio: f.servicio.value.trim(), whatsapp: f.whatsapp.value.replace(/\D/g, ''), email: f.email.value.trim(), alta: f.alta.value || S.hoy, notas: f.notas.value.trim() };
      const btn = f.querySelector('.modal-f .btn:last-child'); btn.disabled = true;
      try {
        let nuevoId = id;
        await op(async () => {
          if (c) { Object.assign(c, await DB.upd('clientes', id, row)); return; }
          const [nc] = await DB.ins('clientes', row); S.clientes.push(nc); nuevoId = nc.id;
          const monto = C.parseMonto(f.monto.value);
          if (monto > 0) {
            const [ab] = await DB.ins('abonos', { cliente_id: nc.id, concepto: row.servicio || 'Abono mensual', monto, moneda: f.moneda.value, frecuencia: 'mensual', dia: Math.min(31, Math.max(1, parseInt(f.dia.value, 10) || 1)), desde: f.desde.value || row.alta });
            S.abonos.push(ab);
            if (f.pagoPrimero.checked) { const [p] = await DB.ins('movs', { tipo: 'ingreso', monto, moneda: ab.moneda, fecha: S.hoy, cliente_id: nc.id, medio: ultimoMedio(), nota: 'Primer mes', categoria: '', fijo: false }); S.movs.push(p); }
          }
        }, c ? 'Cliente actualizado' : 'Cliente creado');
        dlg.close();
        if (!c) abrirFicha(nuevoId); else refrescarFicha();
      } catch (err) { btn.disabled = false; }
    };
  }

  function modalAbono(id, clienteId) {
    const a = id ? S.abonos.find((x) => x.id === id) : null;
    const c = cli(a ? a.cliente_id : clienteId);
    const f = modal(a ? 'Editar abono' : 'Agregar abono · ' + esc(c.nombre), `
      <label class="fld"><span>Concepto</span><input class="inp" name="concepto" value="${esc(a ? a.concepto : c.servicio || '')}" placeholder="Pauta Meta, landing, setup…" autocomplete="off"></label>
      <div class="fld"><span>Monto</span><div class="money">${moneySel(a ? a.moneda : 'USD')}<input class="inp big" name="monto" inputmode="decimal" value="${a ? esc(a.monto) : ''}" placeholder="0" autofocus required autocomplete="off"></div></div>
      <div class="fld"><span>Frecuencia</span><div class="seg" style="width:max-content"><button type="button" data-fr="mensual" class="${!a || a.frecuencia === 'mensual' ? 'on' : ''}">Mensual</button><button type="button" data-fr="unico" class="${a && a.frecuencia === 'unico' ? 'on' : ''}">Pago único</button></div><input type="hidden" name="frecuencia" value="${a ? a.frecuencia : 'mensual'}"></div>
      <div class="frow"><label class="fld"><span id="l-desde">${a && a.frecuencia === 'unico' ? 'Fecha de cobro' : 'Desde'}</span><input class="inp" type="date" name="desde" value="${esc(a ? a.desde : S.hoy)}" required></label>
        <label class="fld" data-mens><span>Día de cobro</span><input class="inp" type="number" name="dia" min="1" max="31" value="${a ? a.dia : Number(S.hoy.slice(8, 10))}"></label>
        <label class="fld" data-mens><span>Hasta (opcional)</span><input class="inp" type="date" name="hasta" value="${esc(a && a.hasta ? a.hasta : '')}"></label></div>
      ${a ? '<p class="mut" style="font-size:.8rem">Si cambiás el monto, cambia también en los meses ya generados. Para un aumento desde este mes, terminá este abono y agregá uno nuevo.</p>' : ''}
    `, `${a ? `<button type="button" class="btn btn-ghost btn-bad sp" data-act="borrar-abono" data-id="${a.id}">${I('trash')}Borrar</button>${a.frecuencia === 'mensual' && (!a.hasta || a.hasta > S.hoy) ? `<button type="button" class="btn" data-act="aumento" data-id="${a.id}">Aumento</button>` : ''}` : ''}<button type="button" class="btn" data-act="cerrar">Cancelar</button><button class="btn btn-p">Guardar</button>`);
    const sync = () => { const m = f.frecuencia.value === 'mensual'; $$('[data-mens]', f).forEach((x) => (x.hidden = !m)); $('#l-desde', f).textContent = m ? 'Desde' : 'Fecha de cobro'; };
    f.querySelector('.seg').addEventListener('click', (e) => { const b = e.target.closest('[data-fr]'); if (!b) return; f.frecuencia.value = b.dataset.fr; $$('.seg button', f).forEach((x) => x.classList.toggle('on', x === b)); sync(); });
    sync();
    f.onsubmit = async (e) => {
      e.preventDefault();
      const monto = C.parseMonto(f.monto.value);
      if (!(monto > 0)) return toast('Poné un monto mayor a cero.');
      const mens = f.frecuencia.value === 'mensual';
      const row = { concepto: f.concepto.value.trim(), monto, moneda: f.moneda.value, frecuencia: f.frecuencia.value, dia: mens ? Math.min(31, Math.max(1, parseInt(f.dia.value, 10) || 1)) : 1, desde: f.desde.value, hasta: mens && f.hasta.value ? f.hasta.value : null };
      if (row.hasta && row.hasta < row.desde) return toast('La fecha "hasta" no puede ser anterior a "desde".');
      try {
        await op(async () => {
          if (a) Object.assign(a, await DB.upd('abonos', a.id, row));
          else { const [r] = await DB.ins('abonos', { ...row, cliente_id: c.id }); S.abonos.push(r); }
        }, 'Abono guardado');
        dlg.close(); refrescarFicha();
      } catch (err) { /* ya avisado */ }
    };
  }

  function modalAumento(id) {
    const a = S.abonos.find((x) => x.id === id);
    const desdeDef = C.sumarMeses(C.ym(S.hoy), 1) + '-01';
    const f = modal('Aumento de abono', `
      <p class="mut" style="font-size:.9rem">Hoy paga <b>${fmt(a.monto, a.moneda)}</b>. Los meses anteriores quedan con el monto viejo.</p>
      <div class="fld"><span>Nuevo monto</span><div class="money">${moneySel(a.moneda)}<input class="inp big" name="monto" inputmode="decimal" autofocus required autocomplete="off"></div></div>
      <label class="fld"><span>A partir de</span><input class="inp" type="date" name="desde" value="${desdeDef}" min="${a.desde}" required><small>Se cobra con el nuevo monto desde el vencimiento de ese mes (día ${a.dia}).</small></label>
    `, `<button type="button" class="btn" data-act="cerrar">Cancelar</button><button class="btn btn-p">Aplicar aumento</button>`);
    f.onsubmit = async (e) => {
      e.preventDefault();
      const monto = C.parseMonto(f.monto.value);
      if (!(monto > 0)) return toast('Poné un monto mayor a cero.');
      const per = C.ym(f.desde.value);
      const nuevoDesde = C.vencimiento(per, a.dia);
      const finViejo = C.vencimiento(C.sumarMeses(per, -1), a.dia);
      if (finViejo < a.desde) return toast('El aumento tiene que ser al menos un mes después de que arrancó el abono.');
      try {
        await op(async () => {
          Object.assign(a, await DB.upd('abonos', a.id, { hasta: finViejo }));
          const [r] = await DB.ins('abonos', { cliente_id: a.cliente_id, concepto: a.concepto, monto, moneda: f.moneda.value, frecuencia: 'mensual', dia: a.dia, desde: nuevoDesde, hasta: null });
          S.abonos.push(r);
        }, 'Aumento aplicado desde ' + nomMes(per));
        dlg.close(); refrescarFicha();
      } catch (err) { /* ya avisado */ }
    };
  }

  /* Pausar, dar de baja y reactivar: cortan o reanudan los abonos mensuales para que no se acumule deuda. */
  async function cambiarEstado(id, estado) {
    const c = cli(id);
    const abs = S.abonos.filter((a) => a.cliente_id === id && a.frecuencia === 'mensual');
    if (estado === 'activo') {
      const corte = abs.reduce((mx, a) => (a.hasta && a.hasta > mx ? a.hasta : mx), '');
      const reanudar = abs.filter((a) => a.hasta && a.hasta === corte);
      const ok = await confirmar(`Vuelve a activo${reanudar.length ? ' y se retoma el cobro de ' + reanudar.map((a) => esc(a.concepto || 'abono') + ' (' + fmt(a.monto, a.moneda) + ')').join(', ') + ' desde hoy' : ''}. Los meses que estuvo ${c.estado === 'pausado' ? 'pausado' : 'de baja'} no se cobran.`, 'Reactivar');
      if (!ok) return;
      await op(async () => {
        Object.assign(c, await DB.upd('clientes', id, { estado: 'activo' }));
        for (const a of reanudar) { const [r] = await DB.ins('abonos', { cliente_id: id, concepto: a.concepto, monto: a.monto, moneda: a.moneda, frecuencia: 'mensual', dia: a.dia, desde: S.hoy > a.hasta ? S.hoy : C.sumarMeses(C.ym(a.hasta), 1) + '-01', hasta: null }); S.abonos.push(r); }
      }, 'Cliente reactivado');
    } else {
      const abiertos = abs.filter((a) => !a.hasta || a.hasta > S.hoy);
      const ok = await confirmar(estado === 'baja' ? `${esc(c.nombre)} pasa a baja. Se deja de generar deuda desde hoy; lo que ya debe sigue apareciendo en cobranza.` : `${esc(c.nombre)} queda pausado. No se generan cuotas nuevas hasta que lo reactives.`, estado === 'baja' ? 'Dar de baja' : 'Pausar', estado === 'baja');
      if (!ok) return;
      await op(async () => {
        Object.assign(c, await DB.upd('clientes', id, { estado }));
        for (const a of abiertos) Object.assign(a, await DB.upd('abonos', a.id, { hasta: a.desde > S.hoy ? a.desde : S.hoy }));
      }, estado === 'baja' ? 'Cliente dado de baja' : 'Cliente pausado');
    }
    refrescarFicha();
  }

  /* Importar clientes pegados desde una planilla. */
  function modalImportar() {
    const f = modal('Importar clientes', `
      <div class="hint">Copiá las filas de tu Excel o Google Sheets y pegalas acá. Orden de columnas:<br><b>Nombre · WhatsApp · Servicio · Monto · Moneda · Día de cobro · Email</b><br>Solo el nombre es obligatorio.</div>
      <label class="fld"><span>Filas</span><textarea class="inp" name="txt" rows="7" placeholder="Juan Pérez	5491122334455	Pauta Meta	150000	ARS	5" autofocus></textarea></label>
      <div class="frow"><label class="fld"><span>Moneda si no dice</span><select class="inp" name="monDef"><option>USD</option><option>ARS</option></select></label><label class="fld"><span>Empiezan a cobrarse</span><input class="inp" type="date" name="desde" value="${S.hoy}"><small>Desde acá se calcula la deuda.</small></label></div>
      <div id="imp-prev"></div>
    `, `<button type="button" class="btn" data-act="cerrar">Cancelar</button><button class="btn btn-p" id="imp-btn" disabled>Importar</button>`);
    const prev = () => {
      const filas = C.parsearClientes(f.txt.value);
      const btn = $('#imp-btn');
      btn.disabled = !filas.length; btn.textContent = filas.length ? 'Importar ' + filas.length + ' cliente' + (filas.length === 1 ? '' : 's') : 'Importar';
      const exist = new Set(S.clientes.map((c) => c.nombre.trim().toLowerCase()));
      $('#imp-prev').innerHTML = filas.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nombre</th><th>WhatsApp</th><th>Servicio</th><th class="r">Abono</th><th>Día</th></tr></thead><tbody>${filas.slice(0, 50).map((r) => `<tr style="cursor:default"><td>${esc(r.nombre)}${exist.has(r.nombre.toLowerCase()) ? ' <span class="pill warn">ya existe</span>' : ''}</td><td>${esc(r.whatsapp) || '<span class="mut">—</span>'}</td><td>${esc(r.servicio) || '<span class="mut">—</span>'}</td><td class="r num">${r.monto ? fmt(r.monto, r.moneda || f.monDef.value) : '<span class="mut">—</span>'}</td><td>${r.dia || '<span class="mut">' + Number(f.desde.value.slice(8, 10)) + '</span>'}</td></tr>`).join('')}</tbody></table></div>${filas.length > 50 ? `<p class="mut" style="font-size:.8rem">…y ${filas.length - 50} más.</p>` : ''}` : '';
    };
    f.txt.addEventListener('input', prev); f.monDef.addEventListener('change', prev); f.desde.addEventListener('change', prev);
    f.onsubmit = async (e) => {
      e.preventDefault();
      const filas = C.parsearClientes(f.txt.value);
      if (!filas.length) return;
      const btn = $('#imp-btn'); btn.disabled = true; btn.textContent = 'Importando…';
      const desde = f.desde.value || S.hoy;
      try {
        await op(async () => {
          for (let i = 0; i < filas.length; i += 200) {
            const lote = filas.slice(i, i + 200);
            const nuevos = await DB.ins('clientes', lote.map((r) => ({ nombre: r.nombre, whatsapp: r.whatsapp, servicio: r.servicio, email: r.email, alta: desde })));
            S.clientes.push(...nuevos);
            const abs = [];
            nuevos.forEach((nc, k) => { const r = lote[k]; if (r.monto > 0) abs.push({ cliente_id: nc.id, concepto: r.servicio || 'Abono mensual', monto: r.monto, moneda: r.moneda || f.monDef.value, frecuencia: 'mensual', dia: r.dia || Number(desde.slice(8, 10)) || 1, desde }); });
            if (abs.length) S.abonos.push(...(await DB.ins('abonos', abs)));
          }
        }, filas.length + ' clientes importados');
        dlg.close();
        if (vista() !== 'clientes') location.hash = '#clientes';
      } catch (err) { btn.disabled = false; btn.textContent = 'Reintentar'; }
    };
  }

  async function cargarFijos() {
    const pend = fijosPendientes();
    if (!pend.length) return;
    const ok = await confirmar(`Se cargan ${pend.length} gastos en ${nomMes(S.movMes)} con el mismo monto que el mes pasado:<br><br>${pend.map((p) => `• ${esc(p.categoria)}${p.nota ? ' (' + esc(p.nota) + ')' : ''}: <b>${fmt(p.monto, p.moneda)}</b>`).join('<br>')}<br><br>Después podés editar cualquiera.`, 'Cargar gastos');
    if (!ok) return;
    await op(async () => {
      const rows = pend.map((p) => { const dia = Number(p.fecha.slice(8, 10)); let f = C.vencimiento(S.movMes, dia); if (f > S.hoy && S.movMes === C.ym(S.hoy)) f = S.hoy; return { tipo: 'gasto', fecha: f, monto: p.monto, moneda: p.moneda, categoria: p.categoria, medio: p.medio, nota: p.nota, cliente_id: p.cliente_id, fijo: true }; });
      S.movs.push(...(await DB.ins('movs', rows)));
    }, pend.length + ' gastos fijos cargados');
  }

  function menuNuevo() {
    const f = modal('¿Qué querés registrar?', `<div style="display:grid;gap:10px">
      <button type="button" class="btn btn-ok btn-block" style="height:54px;font-size:1rem" data-act="cobro">${I('cash')}Cobro de un cliente</button>
      <button type="button" class="btn btn-block" style="height:54px;font-size:1rem" data-act="gasto">${I('minus')}Gasto</button>
      <button type="button" class="btn btn-block" style="height:54px;font-size:1rem" data-act="cliente">${I('users')}Cliente nuevo</button>
      <button type="button" class="btn btn-block" style="height:54px;font-size:1rem" data-act="importar">${I('up')}Importar clientes de una planilla</button></div>`, '<button type="button" class="btn" data-act="cerrar">Cancelar</button>');
    f.onsubmit = (e) => e.preventDefault();
  }

  /* ---------- toast ---------- */
  let tT = 0;
  function toast(msg, accion, fn) {
    const t = $('#toast');
    t.innerHTML = `<span>${esc(msg)}</span>${accion ? `<button type="button">${esc(accion)}</button>` : ''}`;
    if (accion) t.querySelector('button').onclick = () => { t.classList.remove('on'); fn(); };
    t.classList.add('on');
    clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), accion ? 6000 : 2800);
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const a = el.dataset.act, id = el.dataset.id;
    if (el.tagName === 'A') return;
    e.preventDefault();
    if (['cobro', 'gasto', 'cliente', 'importar'].includes(a) && dlg.open && !el.closest('#dlg form')) dlg.close();
    switch (a) {
      case 'cerrar': dlg.close(); break;
      case 'cerrar-ficha': drawer.close(); break;
      case 'menu-nuevo': menuNuevo(); break;
      case 'cobro': {
        const pre = {};
        if (id) { const d = D.por.get(id); pre.cliente_id = id; const mo = Object.keys(d.vencido)[0] || Object.keys(d.deuda)[0] || Object.keys(d.abonoMes)[0]; if (mo) { pre.moneda = mo; pre.monto = d.vencido[mo] || d.deuda[mo] || d.abonoMes[mo]; } }
        modalMov('ingreso', pre); break;
      }
      case 'gasto': modalMov('gasto'); break;
      case 'importar': modalImportar(); break;
      case 'editar-mov': { const m = S.movs.find((x) => x.id === id); if (m) modalMov(m.tipo, {}, m); break; }
      case 'borrar-mov': borrarMov(id); break;
      case 'cliente': modalCliente(id); break;
      case 'ficha': abrirFicha(id); break;
      case 'abono': modalAbono(id, el.dataset.cli); break;
      case 'aumento': modalAumento(id); break;
      case 'borrar-abono': {
        const ab = S.abonos.find((x) => x.id === id);
        if (!(await confirmar('Se borra este abono y todas las cuotas que generó. Si el cliente dejó de pagarlo, mejor poné una fecha "hasta".', 'Borrar abono', true))) return;
        await op(async () => { await DB.del('abonos', id); S.abonos = S.abonos.filter((x) => x.id !== id); }, 'Abono borrado');
        if (ab) refrescarFicha();
        break;
      }
      case 'pausar': cambiarEstado(id, 'pausado'); break;
      case 'baja': cambiarEstado(id, 'baja'); break;
      case 'reactivar': cambiarEstado(id, 'activo'); break;
      case 'borrar-cliente': {
        const c = cli(id);
        if (!(await confirmar(`Se borra <b>${esc(c.nombre)}</b> con sus abonos. Los cobros quedan en la caja como "sin cliente". Esto no se puede deshacer. Si dejó de trabajar con vos, mejor dalo de baja.`, 'Eliminar', true))) return;
        drawer.close();
        await op(async () => { await DB.del('clientes', id); S.clientes = S.clientes.filter((x) => x.id !== id); S.abonos = S.abonos.filter((x) => x.cliente_id !== id); S.movs.forEach((m) => { if (m.cliente_id === id) m.cliente_id = null; }); }, 'Cliente eliminado');
        break;
      }
      case 'wa': avisarWA(id); break;
      case 'mes': S.mes = C.sumarMeses(S.mes, Number(el.dataset.d)); render(); break;
      case 'movmes': S.movMes = C.sumarMeses(S.movMes, Number(el.dataset.d)); render(); break;
      case 'f-est': S.f.est = el.dataset.k; render(); break;
      case 'f-mov': S.f.movTipo = el.dataset.k; render(); break;
      case 'csv': exportarCSV(); break;
      case 'fijos': cargarFijos(); break;
      case 'backup': descargar('caja-respaldo-' + S.hoy + '.json', JSON.stringify({ exportado: new Date().toISOString(), clientes: S.clientes, abonos: S.abonos, movimientos: S.movs, ajustes: S.aj }, null, 2), 'application/json'); break;
      case 'csv-clientes': {
        const fila = (v) => v.map((x) => { const s = String(x == null ? '' : x); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';');
        const out = [fila(['Nombre', 'Empresa', 'Servicio', 'WhatsApp', 'Email', 'Estado', 'Alta', 'Abono mensual', 'Deuda vencida', 'Días de atraso', 'Último pago'])];
        for (const c of S.clientes) { const d = D.por.get(c.id); out.push(fila([c.nombre, c.empresa, c.servicio, c.whatsapp, c.email, c.estado, c.alta, fmtMulti(d.abonoMes), fmtMulti(d.vencido), d.dias, d.ultimoPago ? d.ultimoPago.fecha : ''])); }
        descargar('clientes-' + S.hoy + '.csv', '﻿' + out.join('\r\n'), 'text/csv'); break;
      }
      case 'salir': if (await confirmar(DEMO ? 'Se borran los datos de ejemplo y se vuelven a generar.' : 'Vas a cerrar la sesión en este dispositivo.', DEMO ? 'Borrar' : 'Cerrar sesión')) { await DB.salir(); location.reload(); } break;
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'q-cli') { S.f.q = e.target.value; $('#lista-cli').innerHTML = listaClientes(); }
    else if (e.target.id === 'q-mov') { S.f.movQ = e.target.value; $('#lista-mov').innerHTML = listaMovs(); }
    else if (e.target.closest('#f-aj')) previewAj();
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'aj-tema') { try { localStorage.setItem('caja-tema', e.target.value); } catch (er) { /* ignorar */ } aplicarTema(); }
  });
  document.addEventListener('submit', async (e) => {
    if (e.target.id !== 'f-aj') return;
    e.preventDefault();
    const f = e.target;
    const lista = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
    const nuevo = { ...S.aj, base: f.base.value, tcFuente: f.tcFuente.value, tcManual: C.parseMonto(f.tcManual.value) || S.aj.tcManual, plantilla: f.plantilla.value, alias: f.alias.value, diasProximos: Math.min(31, Math.max(1, parseInt(f.diasProximos.value, 10) || 7)), categorias: lista(f.categorias.value).length ? lista(f.categorias.value) : AJ_DEF.categorias, medios: lista(f.medios.value).length ? lista(f.medios.value) : AJ_DEF.medios };
    try {
      await DB.guardarAj(nuevo);
      S.aj = nuevo; await cargarDolar(); derivar(); render(); toast('Ajustes guardados');
    } catch (er) { toast('No se pudo guardar: ' + er.message); }
  });
  // vista previa del mensaje cuando se abre Ajustes
  new MutationObserver(() => { if ($('#f-aj') && !$('#aj-prev').textContent) previewAj(); }).observe(root, { childList: true });

  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey || !D) return;
    if (dlg.open) return;
    const k = e.key.toLowerCase();
    if (k === 'c') { e.preventDefault(); if (drawer.open) drawer.close(); modalMov('ingreso'); }
    else if (k === 'g') { e.preventDefault(); if (drawer.open) drawer.close(); modalMov('gasto'); }
    else if (k === 'n') { e.preventDefault(); if (drawer.open) drawer.close(); modalCliente(); }
    else if (k === '/') { const q = $('#q-cli') || $('#q-mov'); if (q) { e.preventDefault(); q.focus(); } }
    else if (/^[1-5]$/.test(k) && !drawer.open) location.hash = '#' + VISTAS[Number(k) - 1][0];
  });

  // al volver a la pestaña al otro día, recalcula vencimientos
  document.addEventListener('visibilitychange', () => { if (!document.hidden && D && C.hoyISO() !== S.hoy) { derivar(); render(); } });

  iniciar();
})();
