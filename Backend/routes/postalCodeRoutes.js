import express from 'express';
import {
    getNearbyPostalCodes,
    getPostalCodeDetails,
    validatePostalCode,
    getCacheStats,
    clearCache
} from '../controllers/postalCodeController.js';

const router = express.Router();

// POST /api/geocode/postal-codes/nearby - Get nearby postal codes
router.post('/nearby', getNearbyPostalCodes);

// POST /api/geocode/postal-codes/validate - Validate a postal code
router.post('/validate', validatePostalCode);

// GET /api/geocode/postal-codes/:postalCode - Get details for a specific postal code
router.get('/:postalCode', getPostalCodeDetails);

// GET /api/geocode/cache/stats - Get cache statistics
router.get('/cache/stats', getCacheStats);

// POST /api/geocode/cache/clear - Clear the cache
router.post('/cache/clear', clearCache);

export default router;