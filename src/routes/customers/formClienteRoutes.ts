import express from 'express';
import { getUserByTelefono, createUser, getReporte } from '../../controllers/customer/userController';

import { adminOnly } from "../campaigns";
const router = express.Router();

router.post('/', createUser);
router.get('/', adminOnly, getUserByTelefono);
router.get("/reporte", adminOnly, getReporte);

export default router;