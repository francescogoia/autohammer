import express from 'express';

const router = express.Router();
import { 
    getAllListings, 
    getListingCards, 
    getNearbyListingCards, 
    getFeaturedListing 
} from "../controllers/listingController.js";

// GET /api/listings - Get all listings (full data)
router.get('/', getAllListings);

// GET /api/listings/cards - Get listing cards with filtering support
router.get('/cards', getListingCards);

// GET /api/listings/cards/nearby - Get listing cards sorted by geographic distance
router.get('/cards/nearby', getNearbyListingCards);

// GET /api/listings/featured - Get featured listing
router.get('/featured', getFeaturedListing);

export default router;

