# ClientsMonitoring Backend

Node.js, Express, TypeScript, PostgreSQL y SQL Server.

Copiar `.env.example` a `.env`, completar conexiones, ejecutar `npm ci`, `npm run build`, `npm start`. PM2: `pm2 start ecosystem.config.cjs`.

Rutas existentes: `/api/form`, `/api/flyer`, `/public`. Puerto por defecto: 4000.

Arquitectura por capas: config, controllers por rol, models, routes por rol, middlewares y services. No publicar sin revisar autenticación, CORS y sincronización de esquema.

## NetSuite ODBC (fase de validación)
Instalar el driver SuiteAnalytics Connect de 64 bits y configurar un DSN accesible por la cuenta que ejecuta Node.js. Completar NS_ODBC_DSN, NS_ODBC_USER y NS_ODBC_PASSWORD. Ejecutar `npm install` para actualizar package-lock.json antes de compilar. Validar folio, sucursal, fecha, total y cantidad contra tickets reales antes de desplegar. SQL Server se conserva temporalmente como código legado, pero el controlador consulta NetSuite.
