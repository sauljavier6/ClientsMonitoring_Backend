export type Rules = {items?: number[]; minTotal?: number; minQuantity?: number; branches?: string[]};
export function evaluateRules(r: Rules, ticket: {Total:number; Sucursal:string; Items:{id:number;quantity:number}[]}) {
 const matched = ticket.Items.filter(i => !r.items?.length || r.items.includes(i.id));
 return (!r.items?.length || matched.length > 0) && ticket.Total >= (r.minTotal ?? 0) && matched.reduce((s,i)=>s+i.quantity,0) >= (r.minQuantity ?? 0) && (!r.branches?.length || r.branches.includes(ticket.Sucursal));
}
