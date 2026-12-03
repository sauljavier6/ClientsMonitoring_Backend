import { getNetSuiteConnection } from "../config/odbc";
import { ticketHeaderQuery, ticketLinesQuery } from "../queries/tickets.queries";

export async function findNetSuiteTicket(ticket: string) {
  const connection = await getNetSuiteConnection();
  try {
    const headers = await connection.query<Record<string, unknown>>(ticketHeaderQuery, [ticket]);
    if (headers.length === 0) return null;
    if (headers.length !== 1) throw new Error("Folio ambiguo en NetSuite");
    const normalize = (row: Record<string, unknown>) => Object.fromEntries(Object.entries(row).map(([key, value]) => [key.toLowerCase(), value]));
    const header = normalize(headers[0]);
    const lines = (await connection.query<Record<string, unknown>>(ticketLinesQuery, [Number(header.internalid)])).map(normalize);
    const items = lines.filter(line => line.mainline === "F" && line.taxline === "F" && line.itemid != null && Number(line.quantity) !== 0);
    const locations = [...new Set(items.map(line => line.locationname).filter(Boolean))];
    if (locations.length !== 1) throw new Error("No se pudo determinar una sucursal única para el ticket");
    const total = Number(header.total);
    const articulos = items.reduce((sum, line) => sum + Math.abs(Number(line.quantity)), 0);
    if (header.total == null || !Number.isFinite(total) || !Number.isInteger(articulos)) throw new Error("Importe o cantidad de artículos no válida");
    return { Barra: String(header.barra), Sucursal: String(locations[0]), Total: total, Fecha: new Date(String(header.fecha)), Articulos: articulos };
  } finally {
    await connection.close();
  }
}
