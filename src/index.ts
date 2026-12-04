import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import sequelize from "./config/database";
import indexRoutes from './routes/index';
import morgan from 'morgan';

import { initCampaigns } from "./routes/campaigns";
dotenv.config();

const app = express();
app.use(morgan('dev'));
const origins=(process.env.FRONTEND_ORIGINS||'http://localhost:5173').split(',').map(s=>s.trim());
app.use(cors({origin:(origin,cb)=>cb(null,!origin||origins.includes(origin))}));
app.use('/api/campaigns/admin', express.json({limit:'3mb'}));
app.use(express.json());

// 🔥 Aquí expones la carpeta de imágenes
app.use('/public', express.static('public'));

// Agrupador de rutas
app.use('/api', indexRoutes);

sequelize.sync().then(initCampaigns).then(() => {
  console.log("✅ Base de datos conectada");

  const PORT = Number(process.env.PORT) || 8080;

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
}).catch(err => console.error("❌ Error al conectar BD:", err));