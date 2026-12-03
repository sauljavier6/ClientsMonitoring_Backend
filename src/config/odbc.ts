import * as odbc from "odbc";
import dotenv from "dotenv";
dotenv.config();
export async function getNetSuiteConnection() {
  const { NS_ODBC_DSN, NS_ODBC_USER, NS_ODBC_PASSWORD } = process.env;
  if (!NS_ODBC_DSN || !NS_ODBC_USER || !NS_ODBC_PASSWORD) throw new Error("Configuración NetSuite ODBC incompleta");
  const esc=(v:string)=>/[;{}]|^\s|\s$/.test(v)?"{"+v.replace(/}/g,"}}")+"}":v;
  try {
    return await odbc.connect({connectionString:`DSN=${esc(NS_ODBC_DSN)};UID=${esc(NS_ODBC_USER)};PWD=${esc(NS_ODBC_PASSWORD)};`,loginTimeout:20,connectionTimeout:30});
  } catch(error) {
    const e=error as {message?:string;odbcErrors?:{state?:string;code?:number;message?:string}[]};
    const redact=(v:string)=>[NS_ODBC_PASSWORD,NS_ODBC_USER].reduce((s,secret)=>s.split(secret).join('[REDACTED]'),v);
    console.error("[NETSUITE ODBC] Error de conexión", {dsn:NS_ODBC_DSN,architecture:process.arch,details:e.odbcErrors?.map(d=>({state:d.state,code:d.code,message:redact(d.message||'')})),message:redact(e.message||'Error desconocido')});
    throw new Error("No fue posible conectar con NetSuite ODBC");
  }
}
