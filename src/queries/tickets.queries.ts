// SuiteAnalytics Connect: validar los campos y tipos con tickets reales antes de producción.
export const ticketHeaderQuery = `
 SELECT TOP 2 t.id AS internalid, t.tranid AS barra,
        t.trandate AS fecha, t.foreigntotal AS total
 FROM Transaction t
 WHERE t.type IN ('CustInvc', 'CashSale')
   AND t.tranid = ? AND t.memorized = 'F' AND t.voided = 'F'
`;
export const ticketLinesQuery = `
 SELECT tl.location AS locationid, l.name AS locationname,
        tl.quantity AS quantity, tl.item AS itemid,
        tl.mainline AS mainline, tl.taxline AS taxline
 FROM TransactionLine tl
 LEFT JOIN Location l ON l.id = tl.location
 WHERE tl.transaction = ?
`;
