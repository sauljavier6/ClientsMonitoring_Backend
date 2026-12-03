import * as odbc from "odbc";
import dotenv from "dotenv";
dotenv.config();

export async function getNetSuiteConnection() {
  const { NS_ODBC_DSN, NS_ODBC_USER, NS_ODBC_PASSWORD } = process.env;
  if (!NS_ODBC_DSN || !NS_ODBC_USER || !NS_ODBC_PASSWORD) {
    throw new Error("Configuración NetSuite ODBC incompleta");
  }
  const escapeValue = (value: string) => "{" + value.replace(/}/g, "}}") + "}";
  return odbc.connect(`DSN=${escapeValue(NS_ODBC_DSN)};UID=${escapeValue(NS_ODBC_USER)};PWD=${escapeValue(NS_ODBC_PASSWORD)};`);
}
