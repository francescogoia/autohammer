import express from 'express';
import { createCar } from '../controllers/carController.js';

const router = express.Router();
router.post('/', createCar);
export default router;
