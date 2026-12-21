import { getNetSuiteConnection } from "../config/odbc";
import { ticketHeaderQuery, ticketLinesQuery } from "../queries/tickets.queries";

export async function findNetSuiteTicket(ticket: string) {
 const conn = await getNetSuiteConnection();
 try {
  const normalize = (row: Record<string, unknown>) => Object.fromEntries(Object.entries(row).map(([k,v]) => [k.toLowerCase(),v]));
  const headers = await conn.query<Record<string, unknown>>(ticketHeaderQuery,[ticket]);
  if (!headers.length) return null;
  if (headers.length !== 1) throw new Error("Folio ambiguo en NetSuite");
  const h = normalize(headers[0]);
  const lines = (await conn.query<Record<string, unknown>>(ticketLinesQuery,[Number(h.internalid)])).map(normalize);
  // Las líneas contables de costo de ventas no representan productos comprados.
  // No deduplicar por artículo: puede haber varias líneas de venta legítimas.
  const items = lines.filter(l => l.mainline === "F" && l.taxline === "F" && l.iscogs === "F" && l.itemid != null && l.quantity != null && Number(l.quantity) !== 0);
  const locations = [...new Set(items.map(l => l.locationname).filter(Boolean))];
  if (locations.length !== 1) throw new Error("Sucursal no determinada");
  const code = String(locations[0]).match(/^\s*(\d{3})\b/)?.[1];
  const total = Number(h.total), fecha = new Date(String(h.fecha));
  const purchasedItems = items.map(i => ({id:Number(i.itemid),quantity:Math.abs(Number(i.quantity))}));
  if (purchasedItems.some(i => !Number.isSafeInteger(i.id) || i.id <= 0 || !Number.isFinite(i.quantity))) {
   throw new Error("Datos de ticket no válidos: artículo o cantidad inválidos");
  }
  // NetSuite puede devolver cantidades fraccionarias en productos por peso.
  const articulos = purchasedItems.reduce((sum,i) => sum + i.quantity,0);
  const invalidFields = [
   !code ? "sucursal" : null,
   h.total == null || !Number.isFinite(total) ? "total" : null,
   !Number.isFinite(articulos) || articulos < 0 ? "cantidad" : null,
   !Number.isFinite(fecha.getTime()) ? "fecha" : null
  ].filter(Boolean);
  if (!code || invalidFields.length) throw new Error("Datos de ticket no válidos: " + invalidFields.join(", "));
  return { Sucursal: code, Total: total, Fecha: fecha, Articulos: articulos, Items: purchasedItems };
 } finally { await conn.close(); }
}
