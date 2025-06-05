import express from 'express';

const router = express.Router();
import getAllListings from "../controlers/listingControler";

// GET /api/listings
router.get('/', getAllListings);

module.exports = router;