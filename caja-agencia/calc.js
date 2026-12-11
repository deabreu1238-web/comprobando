/* Motor de cuentas de la caja. Sin dependencias: corre igual en el navegador y en Node (tests).
   Fechas siempre como texto 'AAAA-MM-DD' (hora local), períodos como 'AAAA-MM'.
   Regla central: lo que se le cobra a un cliente sale de sus abonos; lo que pagó se aplica a la deuda más vieja primero. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Calc = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const pad = (n) => String(n).padStart(2, '0');
  const hoyISO = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const ym = (iso) => iso.slice(0, 7);
  const diasDelMes = (y, m) => new Date(y, m, 0).getDate(); // m: 1..12
  const sumarMeses = (per, n) => {
    let [y, m] = per.split('-').map(Number);
    m += n; y += Math.floor((m - 1) / 12); m = ((m - 1) % 12 + 12) % 12 + 1;
    return y + '-' + pad(m);
  };
  const vencimiento = (per, dia) => {
    const [y, m] = per.split('-').map(Number);
    return per + '-' + pad(Math.min(Math.max(1, dia || 1), diasDelMes(y, m)));
  };
  const diasEntre = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 864e5);
  const r2 = (n) => Math.round(n * 100) / 100;

  /* Cargos que genera un abono hasta el mes de `hoy` inclusive.
     Mensual: un cargo por mes desde `desde` hasta `hasta` (o hasta hoy), con vencimiento el `dia` de cada mes.
     El primer mes vence el día del alta si el día de cobro ya pasó ese mes. Único: un solo cargo en la fecha `desde`. */
  function cargosDeAbono(ab, hoy) {
    const out = [];
    const monto = Number(ab.monto) || 0;
    if (!ab.desde || monto <= 0) return out;
    if (ab.frecuencia === 'unico') {
      if (ab.desde <= hoy || ym(ab.desde) === ym(hoy)) out.push({ abono_id: ab.id, concepto: ab.concepto || 'Pago único', periodo: ym(ab.desde), vence: ab.desde, monto, moneda: ab.moneda });
      return out;
    }
    const fin = ab.hasta && ab.hasta < hoy ? ab.hasta : hoy;
    let per = ym(ab.desde);
    const ultimo = ym(fin);
    let guard = 0;
    while (per <= ultimo && guard++ < 600) {
      let vence = vencimiento(per, ab.dia);
      if (per === ym(ab.desde) && vence < ab.desde) vence = ab.desde;
      // con fecha de fin: solo cuentan los meses que arrancaron antes de la baja
      if (!(ab.hasta && vence > ab.hasta && per !== ym(ab.desde))) {
        out.push({ abono_id: ab.id, concepto: ab.concepto || 'Abono mensual', periodo: per, vence, monto, moneda: ab.moneda });
      }
      per = sumarMeses(per, 1);
    }
    return out;
  }

  /* Estado de cuenta de un cliente, separado por moneda. */
  function estadoCliente(clienteId, abonos, movs, hoy) {
    const porMoneda = {};
    const get = (mon) => (porMoneda[mon] ||= { moneda: mon, cargado: 0, pagado: 0, saldo: 0, vencido: 0, porVencer: 0, aFavor: 0, cargos: [], diasAtraso: 0, mesesAdeudados: 0 });
    for (const ab of abonos) if (ab.cliente_id === clienteId) for (const c of cargosDeAbono(ab, hoy)) get(c.moneda).cargos.push({ ...c, pagado: 0 });
    const pagos = movs.filter((m) => m.tipo === 'ingreso' && m.cliente_id === clienteId);
    for (const p of pagos) get(p.moneda).pagado += Number(p.monto) || 0;
    for (const e of Object.values(porMoneda)) {
      e.cargos.sort((a, b) => (a.vence < b.vence ? -1 : a.vence > b.vence ? 1 : 0));
      let disponible = e.pagado;
      for (const c of e.cargos) {
        e.cargado += c.monto;
        const aplica = Math.min(disponible, c.monto);
        c.pagado = r2(aplica); disponible = r2(disponible - aplica);
        c.resta = r2(c.monto - c.pagado);
        c.estado = c.resta <= 0 ? 'pagado' : c.vence < hoy ? 'vencido' : 'por_vencer';
        if (c.resta > 0) {
          if (c.estado === 'vencido') { e.vencido += c.resta; e.diasAtraso = Math.max(e.diasAtraso, diasEntre(c.vence, hoy)); e.mesesAdeudados++; }
          else e.porVencer += c.resta;
        }
      }
      e.aFavor = r2(disponible);
      e.cargado = r2(e.cargado); e.vencido = r2(e.vencido); e.porVencer = r2(e.porVencer);
      e.saldo = r2(e.vencido + e.porVencer - e.aFavor);
      e.proximo = e.cargos.find((c) => c.estado === 'por_vencer') || null;
    }
    return porMoneda;
  }

  /* Conversión a la moneda base. tc = pesos por dólar. */
  function convertir(monto, moneda, base, tc) {
    if (moneda === base) return monto;
    if (!tc) return 0;
    return moneda === 'USD' ? monto * tc : monto / tc;
  }

  /* Totales de un período (AAAA-MM) de los movimientos, por moneda y convertidos. */
  function resumenMes(movs, per, base, tc) {
    const r = { ingresos: 0, gastos: 0, neto: 0, porMoneda: {}, porCategoria: {}, porMedio: {}, cantIngresos: 0 };
    for (const m of movs) {
      if (ym(m.fecha) !== per) continue;
      const v = convertir(Number(m.monto) || 0, m.moneda, base, tc);
      const pm = (r.porMoneda[m.moneda] ||= { ingresos: 0, gastos: 0 });
      if (m.tipo === 'ingreso') { r.ingresos += v; pm.ingresos += Number(m.monto); r.cantIngresos++; r.porMedio[m.medio || 'Sin medio'] = (r.porMedio[m.medio || 'Sin medio'] || 0) + v; }
      else { r.gastos += v; pm.gastos += Number(m.monto); const k = m.categoria || 'Otros'; r.porCategoria[k] = (r.porCategoria[k] || 0) + v; }
    }
    r.neto = r.ingresos - r.gastos;
    r.margen = r.ingresos > 0 ? r.neto / r.ingresos : 0;
    return r;
  }

  /* Ingreso mensual recurrente: abonos mensuales vigentes de clientes activos. */
  function mrr(clientes, abonos, hoy, base, tc) {
    const activos = new Set(clientes.filter((c) => c.estado === 'activo').map((c) => c.id));
    let t = 0;
    for (const ab of abonos) {
      if (ab.frecuencia !== 'mensual' || !activos.has(ab.cliente_id)) continue;
      if (ab.desde > hoy || (ab.hasta && ab.hasta < hoy)) continue;
      t += convertir(Number(ab.monto) || 0, ab.moneda, base, tc);
    }
    return t;
  }

  /* Rellena una plantilla de mensaje con {variables}. */
  function plantilla(txt, vars) {
    return String(txt || '').replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : m));
  }

  /* Lee un monto escrito a la argentina o a la yanqui: 150.000 · 150000,50 · 1.234,5 · 150.5 · US$ 300 */
  function parseMonto(txt) {
    let t = String(txt == null ? '' : txt).replace(/[^\d,.-]/g, '');
    if (!t) return 0;
    if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    else t = t.replace(/,/g, '');
    const n = Number(t);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
  }

  /* Interpreta texto pegado desde una planilla: una fila por cliente.
     Columnas: nombre, whatsapp, servicio, monto, moneda, día de cobro, email. Separador: tab, ; o , */
  function parsearClientes(texto) {
    const filas = [];
    const lineas = String(texto || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    for (const l of lineas) {
      const sep = l.includes('\t') ? '\t' : l.includes(';') ? ';' : ',';
      const c = l.split(sep).map((x) => x.trim());
      if (!c[0] || /^nombre$/i.test(c[0])) continue;
      const monto = parseMonto(c[3]);
      const monTxt = (c[4] || '').toUpperCase();
      const moneda = !monTxt ? '' : /US|DOL|U\$/.test(monTxt) ? 'USD' : 'ARS';
      const d = parseInt(c[5], 10);
      const dia = d >= 1 ? Math.min(31, d) : null;
      filas.push({ nombre: c[0], whatsapp: (c[1] || '').replace(/[^\d]/g, ''), servicio: c[2] || '', monto, moneda, dia, email: c[6] || '' });
    }
    return filas;
  }

  return { parseMonto, hoyISO, ym, sumarMeses, vencimiento, diasEntre, cargosDeAbono, estadoCliente, convertir, resumenMes, mrr, plantilla, parsearClientes };
});
