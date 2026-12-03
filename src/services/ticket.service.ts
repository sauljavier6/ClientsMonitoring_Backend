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
  const items = lines.filter(l => l.mainline === "F" && l.taxline === "F" && l.itemid != null && Number(l.quantity) !== 0);
  const locations = [...new Set(items.map(l => l.locationname).filter(Boolean))];
  if (locations.length !== 1) throw new Error("Sucursal no determinada");
  const code = String(locations[0]).match(/^\s*(\d{3})\b/)?.[1];
  const total = Number(h.total), fecha = new Date(String(h.fecha));
  const articulos = items.reduce((sum,l) => sum + Math.abs(Number(l.quantity)),0);
  if (!code || h.total == null || !Number.isFinite(total) || !Number.isInteger(articulos) || !Number.isFinite(fecha.getTime())) throw new Error("Datos de ticket no válidos");
  return { Sucursal: code, Total: total, Fecha: fecha, Articulos: articulos, Items: items.map(i => ({id:Number(i.itemid),quantity:Math.abs(Number(i.quantity))})) };
 } finally { await conn.close(); }
}
