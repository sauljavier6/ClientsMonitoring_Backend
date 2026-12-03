import * as odbc from "odbc";
import dotenv from "dotenv";
dotenv.config();
export async function getNetSuiteConnection() {
  const { NS_ODBC_DSN, NS_ODBC_USER, NS_ODBC_PASSWORD } = process.env;
  if (!NS_ODBC_DSN || !NS_ODBC_USER || !NS_ODBC_PASSWORD) throw new Error("Configuración NetSuite ODBC incompleta");
  const esc = (v: string) => "{" + v.replace(/}/g, "}}") + "}";
  return odbc.connect(`DSN=${esc(NS_ODBC_DSN)};UID=${esc(NS_ODBC_USER)};PWD=${esc(NS_ODBC_PASSWORD)};`);
}
