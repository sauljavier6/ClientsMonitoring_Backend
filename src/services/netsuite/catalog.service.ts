import { getNetSuiteConnection } from '../../config/odbc';
export async function searchItems(q:string){
 const start=Date.now();console.log('[CATALOGO] Iniciando búsqueda de artículos');
 const conn=await getNetSuiteConnection();
 try{
 const pattern='%'+q.toUpperCase()+'%';
 const numeric=/^\d+$/.test(q)&&Number.isSafeInteger(Number(q));
 const sql="SELECT TOP 100 id, itemid, displayname FROM Item WHERE isinactive='F' AND (UPPER(itemid) LIKE ? OR UPPER(displayname) LIKE ?"+(numeric?" OR id = ?":"")+") ORDER BY itemid";
 const rows=await conn.query<Record<string,unknown>>(sql,numeric?[pattern,pattern,Number(q)]:[pattern,pattern]);
 const result=rows.map(row=>{const r=Object.fromEntries(Object.entries(row).map(([k,v])=>[k.toLowerCase(),v]));return {id:Number(r.id),itemid:String(r.itemid??''),displayname:String(r.displayname??r.itemid??'')};}).filter(r=>Number.isSafeInteger(r.id)&&r.id>0);
 console.log('[CATALOGO] Resultados',result.length,'Tiempo',Date.now()-start,'ms');return result;
 }finally{await conn.close();}
}
