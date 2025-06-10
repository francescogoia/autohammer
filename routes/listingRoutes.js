import express from 'express';

const router = express.Router();
import {getAllListings} from "../controllers/listingController.js";

// GET /api/listings
router.get('/', getAllListings);

export default router;

