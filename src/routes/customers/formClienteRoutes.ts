import express from 'express';
import { getUserByTelefono, createUser, getReporte } from '../../controllers/customer/userController';

const router = express.Router();

router.post('/', createUser);
router.get('/', getUserByTelefono);
router.get("/reporte", getReporte);

export default router;