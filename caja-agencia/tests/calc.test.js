const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../calc.js');

const ab = (o) => ({ id: 'a1', cliente_id: 'c1', concepto: 'Abono', monto: 100, moneda: 'USD', frecuencia: 'mensual', dia: 10, desde: '2026-09-05', hasta: null, ...o });
const pago = (monto, fecha = '2026-10-01', moneda = 'USD') => ({ tipo: 'ingreso', cliente_id: 'c1', monto, moneda, fecha });

test('mensual genera un cargo por mes hasta hoy', () => {
  const c = C.cargosDeAbono(ab(), '2026-12-11');
  assert.deepEqual(c.map((x) => x.vence), ['2026-09-10', '2026-10-10', '2026-11-10', '2026-12-10']);
});
test('si el día de cobro ya pasó en el mes de alta, vence el día del alta', () => {
  const c = C.cargosDeAbono(ab({ desde: '2026-09-20' }), '2026-10-01');
  assert.deepEqual(c.map((x) => x.vence), ['2026-09-20', '2026-10-10']);
});
test('día 31 en meses cortos vence el último día', () => {
  const c = C.cargosDeAbono(ab({ dia: 31, desde: '2026-02-01' }), '2026-04-30');
  assert.deepEqual(c.map((x) => x.vence), ['2026-02-28', '2026-03-31', '2026-04-30']);
});
test('con fecha de baja no genera meses posteriores', () => {
  const c = C.cargosDeAbono(ab({ hasta: '2026-11-05' }), '2026-12-11');
  assert.deepEqual(c.map((x) => x.periodo), ['2026-09', '2026-10']);
  const c2 = C.cargosDeAbono(ab({ hasta: '2026-11-10' }), '2026-12-11');
  assert.deepEqual(c2.map((x) => x.periodo), ['2026-09', '2026-10', '2026-11']);
});
test('pago único', () => {
  assert.equal(C.cargosDeAbono(ab({ frecuencia: 'unico', desde: '2026-12-20' }), '2026-12-11').length, 1);
  assert.equal(C.cargosDeAbono(ab({ frecuencia: 'unico', desde: '2027-01-20' }), '2026-12-11').length, 0);
});
test('pagos se aplican a la deuda más vieja y calcula atraso', () => {
  const e = C.estadoCliente('c1', [ab()], [pago(150)], '2026-12-11').USD;
  assert.equal(e.cargado, 400); assert.equal(e.pagado, 150);
  assert.deepEqual(e.cargos.map((c) => c.estado), ['pagado', 'vencido', 'vencido', 'vencido']);
  assert.equal(e.cargos[1].resta, 50);
  assert.equal(e.vencido, 250); assert.equal(e.porVencer, 0); assert.equal(e.saldo, 250);
  assert.equal(e.mesesAdeudados, 3); assert.equal(e.diasAtraso, C.diasEntre('2026-10-10', '2026-12-11'));
});
test('cargo del mes que todavía no venció queda por vencer', () => {
  const e = C.estadoCliente('c1', [ab({ dia: 20 })], [pago(300)], '2026-12-11').USD;
  assert.equal(e.vencido, 0); assert.equal(e.porVencer, 100); assert.equal(e.proximo.vence, '2026-12-20');
});
test('pago de más queda a favor y monedas no se mezclan', () => {
  const r = C.estadoCliente('c1', [ab({ desde: '2026-12-01' })], [pago(250), pago(5000, '2026-12-01', 'ARS')], '2026-12-11');
  assert.equal(r.USD.aFavor, 150); assert.equal(r.USD.saldo, -150);
  assert.equal(r.ARS.aFavor, 5000);
});
test('resumen del mes convierte a moneda base', () => {
  const movs = [pago(100, '2026-12-02'), { tipo: 'gasto', monto: 50000, moneda: 'ARS', fecha: '2026-12-03', categoria: 'Pauta' }, pago(999, '2026-11-30')];
  const r = C.resumenMes(movs, '2026-12', 'ARS', 1000);
  assert.equal(r.ingresos, 100000); assert.equal(r.gastos, 50000); assert.equal(r.neto, 50000); assert.equal(r.margen, 0.5);
  assert.equal(r.porCategoria.Pauta, 50000);
  assert.equal(C.resumenMes(movs, '2026-12', 'USD', 1000).neto, 50);
});
test('mrr solo cuenta clientes activos y abonos vigentes', () => {
  const cl = [{ id: 'c1', estado: 'activo' }, { id: 'c2', estado: 'baja' }];
  const abs = [ab(), ab({ id: 'a2', cliente_id: 'c2' }), ab({ id: 'a3', frecuencia: 'unico' }), ab({ id: 'a4', monto: 50000, moneda: 'ARS' })];
  assert.equal(C.mrr(cl, abs, '2026-12-11', 'USD', 1000), 150);
});
test('plantilla de WhatsApp', () => {
  assert.equal(C.plantilla('Hola {nombre}, debés {monto}. {x}', { nombre: 'Ana', monto: 'US$ 100' }), 'Hola Ana, debés US$ 100. {x}');
});
test('pegar clientes desde planilla', () => {
  const f = C.parsearClientes('Nombre\tWhatsApp\tServicio\tMonto\tMoneda\tDía\nJuan Pérez\t+54 9 11 2233-4455\tPauta Meta\t150.000\tARS\t5\nAna;5491100000000;Panel;300;USD;10\nLuis; ; ; 1.234,50; pesos;');
  assert.equal(f.length, 3);
  assert.deepEqual(f[0], { nombre: 'Juan Pérez', whatsapp: '5491122334455', servicio: 'Pauta Meta', monto: 150000, moneda: 'ARS', dia: 5, email: '' });
  assert.equal(f[1].moneda, 'USD'); assert.equal(f[1].monto, 300);
  assert.equal(f[2].monto, 1234.5); assert.equal(f[2].moneda, 'ARS'); assert.equal(f[2].dia, null);
});
test('leer montos', () => {
  for (const [i, o] of [['150.000', 150000], ['150000,50', 150000.5], ['1.234,5', 1234.5], ['150.5', 150.5], ['US$ 300', 300], ['$ 1.500.000', 1500000], ['1,500', 1500], ['', 0], ['abc', 0]]) assert.equal(C.parseMonto(i), o, i);
});
