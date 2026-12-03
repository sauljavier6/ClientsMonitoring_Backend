# ClientsMonitoring Backend

Node.js, Express, TypeScript, PostgreSQL y SQL Server.

Copiar `.env.example` a `.env`, completar conexiones, ejecutar `npm ci`, `npm run build`, `npm start`. PM2: `pm2 start ecosystem.config.cjs`.

Rutas existentes: `/api/form`, `/api/flyer`, `/public`. Puerto por defecto: 4000.

Arquitectura por capas: config, controllers por rol, models, routes por rol, middlewares y services. No publicar sin revisar autenticación, CORS y sincronización de esquema.
