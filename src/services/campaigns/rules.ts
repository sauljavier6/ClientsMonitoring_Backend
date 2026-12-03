export type Rules = {items?: number[]; minTotal?: number; minQuantity?: number; branches?: string[]};
type Ticket = {Total:number; Sucursal:string; Items:{id:number;quantity:number}[]};
export function diagnoseRules(r:Rules,ticket:Ticket){
 const matched=ticket.Items.filter(i=>!r.items?.length||r.items.includes(i.id));
 return [
 {code:'ITEM',ok:!r.items?.length||matched.length>0,message:'El ticket no contiene un producto participante.'},
 {code:'TOTAL',ok:ticket.Total>=(r.minTotal??0),message:'El ticket no alcanza el importe mínimo de compra.'},
 {code:'QUANTITY',ok:matched.reduce((s,i)=>s+i.quantity,0)>=(r.minQuantity??0),message:'El ticket no alcanza la cantidad mínima de productos participantes.'},
 {code:'BRANCH',ok:!r.branches?.length||r.branches.includes(ticket.Sucursal),message:'La sucursal del ticket no participa en esta promoción.'}
 ];
}
export function evaluateRules(r:Rules,ticket:Ticket){return diagnoseRules(r,ticket).every(x=>x.ok);}
