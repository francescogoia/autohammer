import geonamesService from '../services/geonamesService.js';
import GermanZipCodeValidator from '../utils/germanZipCodeValidator.js';
import { handleError, handleBadRequest } from '../utils/errorHandler.js';

/**
 * Get nearby postal codes for a given German postal code and radius
 * POST /api/geocode/postal-codes/nearby
 * Body: { postalCode: string, radius: number }
 */
export async function getNearbyPostalCodes(req, res) {
    try {
        const { postalCode, radius } = req.body;

        // Validate inputs
        if (!postalCode || !radius) {
            return handleBadRequest(res, 'Both postalCode and radius are required');
        }

        // Validate postal code
        if (!GermanZipCodeValidator.isValid(postalCode)) {
            return handleBadRequest(res, 'Invalid German postal code. Must be 5 digits between 01001 and 99998');
        }

        // Validate radius (1-30 km)
        const radiusNum = Number(radius);
        if (!GermanZipCodeValidator.isValidRadius(radiusNum)) {
            return handleBadRequest(res, 'Invalid radius. Must be between 1 and 30 kilometers');
        }

        // Get nearby postal codes
        const nearbyPostalCodes = await geonamesService.getNearbyPostalCodes(postalCode, radiusNum);

        res.json({
            success: true,
            postalCode: postalCode,
            radius: radiusNum,
            postalCodes: nearbyPostalCodes,
            count: nearbyPostalCodes.length
        });

    } catch (error) {
        console.error('Error getting nearby postal codes:', error);
        
        // Check for specific error types
        if (error.message.includes('Invalid')) {
            return handleBadRequest(res, error.message);
        }
        
        handleError(res, error, 'Failed to fetch nearby postal codes');
    }
}

/**
 * Get details for a specific postal code
 * GET /api/geocode/postal-codes/:postalCode
 */
export async function getPostalCodeDetails(req, res) {
    try {
        const { postalCode } = req.params;

        // Validate postal code
        if (!GermanZipCodeValidator.isValid(postalCode)) {
            return handleBadRequest(res, 'Invalid German postal code. Must be 5 digits between 01001 and 99998');
        }

        // Get postal code details
        const details = await geonamesService.getPostalCodeDetails(postalCode);

        res.json({
            success: true,
            ...details
        });

    } catch (error) {
        console.error('Error getting postal code details:', error);
        
        if (error.message === 'Postal code not found') {
            return res.status(404).json({
                success: false,
                message: 'Postal code not found'
            });
        }
        
        handleError(res, error, 'Failed to fetch postal code details');
    }
}

/**
 * Validate a postal code
 * POST /api/geocode/postal-codes/validate
 * Body: { postalCode: string }
 */
export async function validatePostalCode(req, res) {
    try {
        const { postalCode } = req.body;

        if (!postalCode) {
            return handleBadRequest(res, 'Postal code is required');
        }

        const isValid = GermanZipCodeValidator.isValid(postalCode);
        const formatted = GermanZipCodeValidator.format(postalCode);
        const region = GermanZipCodeValidator.getRegion(formatted || postalCode);

        res.json({
            success: true,
            postalCode: postalCode,
            isValid: isValid,
            formatted: formatted,
            region: region
        });

    } catch (error) {
        console.error('Error validating postal code:', error);
        handleError(res, error, 'Failed to validate postal code');
    }
}

/**
 * Get cache statistics
 * GET /api/geocode/cache/stats
 */
export async function getCacheStats(req, res) {
    try {
        const stats = geonamesService.getCacheStats();
        
        res.json({
            success: true,
            cache: stats
        });

    } catch (error) {
        console.error('Error getting cache stats:', error);
        handleError(res, error, 'Failed to get cache statistics');
    }
}

/**
 * Clear the cache
 * POST /api/geocode/cache/clear
 */
export async function clearCache(req, res) {
    try {
        geonamesService.clearCache();
        
        res.json({
            success: true,
            message: 'Cache cleared successfully'
        });

    } catch (error) {
        console.error('Error clearing cache:', error);
        handleError(res, error, 'Failed to clear cache');
    }
}