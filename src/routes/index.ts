import { Router } from 'express';
import formClienteRoutes from './customers/formClienteRoutes';
import flyerRoutes from './admin/flyerRoutes';

import { campaigns } from "./campaigns";
const router = Router();
router.use("/campaigns", campaigns);

// Prefijos para cada grupo de rutas
router.use('/form', formClienteRoutes);
router.use('/flyer', flyerRoutes);

export default router;