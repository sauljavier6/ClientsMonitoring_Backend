// Ejecutar después de npm run build: node --test tests/ticket.service.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const odbcPath = require.resolve('../dist/config/odbc');
const {ticketHeaderQuery, ticketLinesQuery} = require('../dist/queries/tickets.queries');
const {evaluateRules} = require('../dist/services/campaigns/rules');

let headers, lines, closed;
require.cache[odbcPath] = {
 id: odbcPath, filename: odbcPath, loaded: true,
 exports: {getNetSuiteConnection: async () => ({
  query: async (sql, binds) => {
   if (sql === ticketHeaderQuery) {
    assert.deepEqual(binds, ['0001010120260000000000001']);
    return headers;
   }
   assert.equal(sql, ticketLinesQuery);
   assert.deepEqual(binds, [100001]);
   assert.match(sql, /tl\.iscogs\s*=\s*'F'/i);
   // Incluimos también líneas COGS para probar el filtro defensivo del servicio.
   return lines;
  },
  close: async () => { closed = true; }
 })}
};
const {findNetSuiteTicket} = require('../dist/services/ticket.service');
const ticket = '0001010120260000000000001';
const line = (itemid, quantity, extra = {}) => ({
 itemid, quantity, locationname: '001 PRUEBA',
 mainline: 'F', taxline: 'F', iscogs: 'F', ...extra
});
test.beforeEach(() => {
 headers = [{internalid: 100001n, fecha: '2026-01-01 00:00:00', total: 123.45}];
 lines = [];
 closed = false;
});
test('permite cantidades por peso y excluye costo de ventas, impuestos y líneas sin cantidad', async () => {
 lines = [
  line(101n, -1.5), line(101n, 1.5, {iscogs:'T'}), line(101n, -1.5, {iscogs:'T'}),
  line(102n, -0.79), line(102n, 0.79, {iscogs:'T'}), line(102n, -0.79, {iscogs:'T'}),
  line(103n, -2), line(103n, -3), // Dos ventas legítimas del mismo artículo.
  line(104n, null), line(33n, -1, {taxline:'T'}), line(null, null, {mainline:'T'})
 ];
 const result = await findNetSuiteTicket(ticket);
 assert.equal(result.Sucursal, '001');
 assert.equal(result.Total, 123.45);
 assert.equal(result.Articulos, 7.29);
 assert.deepEqual(result.Items, [
  {id:101, quantity:1.5}, {id:102, quantity:0.79},
  {id:103, quantity:2}, {id:103, quantity:3}
 ]);
 assert.equal(evaluateRules({items:[101],minQuantity:2}, result), false);
 assert.equal(evaluateRules({items:[103],minQuantity:5}, result), true);
 assert.equal(evaluateRules({items:[103],minTotal:200}, result), false);
 assert.equal(evaluateRules({branches:['002']}, result), false);
 assert.equal(closed, true);
});
test('preserva tickets enteros', async () => {
 lines = [line(103n, -4)];
 assert.equal((await findNetSuiteTicket(ticket)).Articulos, 4);
});
test('rechaza cantidad no numérica y cierra la conexión', async () => {
 lines = [line(101n, 'sin cantidad')];
 await assert.rejects(findNetSuiteTicket(ticket), /cantidad inválidos/);
 assert.equal(closed, true);
});
test('rechaza total o fecha inválidos', async () => {
 lines = [line(101n, -1)];
 headers[0].total = null;
 headers[0].fecha = 'invalid';
 await assert.rejects(findNetSuiteTicket(ticket), /total, fecha/);
});
test('rechaza sucursales ambiguas', async () => {
 lines = [line(101n, -1), line(101n, -1, {locationname:'002 PRUEBA'})];
 await assert.rejects(findNetSuiteTicket(ticket), /Sucursal no determinada/);
});
test('rechaza folio ambiguo y devuelve null si no existe', async () => {
 headers.push(headers[0]);
 await assert.rejects(findNetSuiteTicket(ticket), /Folio ambiguo/);
 headers = [];
 assert.equal(await findNetSuiteTicket(ticket), null);
 assert.equal(closed, true);
});
