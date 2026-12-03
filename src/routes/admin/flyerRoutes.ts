// src/routes/flyer.ts
import express from 'express';
import { updateFlyer, getAllFlyers, createFlyer } from '../../controllers/admin/flyerController';
import { upload } from '../../middlewares/upload';

import { adminOnly } from "../campaigns";
const router = express.Router();

router.put('/', adminOnly, upload.single('image'), updateFlyer);
router.get('/', getAllFlyers);
router.post('/', adminOnly, createFlyer);

export default router;
