import Listing from '../models/Listing.js';
import {
    buildCarFilter,
    buildListingFilter,
    buildAggregationMatchConditions,
    buildCarMatchConditions,
    buildSequentialSearchPipelines
} from '../utils/filterBuilder.js';
import {
    transformListingCard,
    transformNearbyListingCard,
} from '../utils/listingDataTransformer.js';
import { buildPagination, createEmptyResponse } from '../utils/pagination.js';
import { handleError, handleNotFound, handleBadRequest } from '../utils/errorHandler.js';
import { getMatchingCarIds } from '../utils/carHelpers.js';
import geonamesService from '../services/geonamesService.js';
import GermanZipCodeValidator from '../utils/germanZipCodeValidator.js';

// Constants
const SORT_OPTIONS = {
    ending_soonest: { endDate: 1 },
    newly_listed: { created_at: -1 },
    price_low_to_high: { current_high_bid: 1 },
    price_high_to_low: { current_high_bid: -1 },
    kilometers_low_to_high: { 'car.kilometers': 1 },
    kilometers_high_to_low: { 'car.kilometers': -1 },
    vote_count_desc: { vote_count: -1 },
    default: { endDate: 1 }
};

const CAR_SELECT_FIELDS = 'make model modelyear kilometers exteriorImages interiorImages serviceDocuments mechanicalImages otherImages location';
const LISTING_SELECT_FIELDS = 'current_high_bid endDate location vote_count starting_bid reserve_price reserve_met created_at is_featured';

// Helper Functions
function buildSortOptions(sortBy) {
    return SORT_OPTIONS[sortBy] || SORT_OPTIONS.default;
}

function isKilometerSort(sortBy) {
    return sortBy === 'kilometers_low_to_high' || sortBy === 'kilometers_high_to_low';
}

async function handlePostalCodeFiltering(query) {
    const { postalCode, radius } = query;
    if (!postalCode || !radius) return query;

    // Validate postal code
    if (!GermanZipCodeValidator.isValid(postalCode)) {
        throw new Error('Invalid German postal code. Must be 5 digits between 01001 and 99998');
    }

    // Validate radius
    const radiusNum = Number(radius);
    if (!GermanZipCodeValidator.isValidRadius(radiusNum)) {
        throw new Error('Invalid radius. Must be between 1 and 30 kilometers');
    }

    try {
        const nearbyPostalCodes = await geonamesService.getNearbyPostalCodes(postalCode, radiusNum);
        const modifiedQuery = { ...query };
        modifiedQuery.postalCodes = nearbyPostalCodes;
        delete modifiedQuery.postalCode;
        delete modifiedQuery.radius;
        return modifiedQuery;
    } catch (geoError) {
        throw new Error(`Failed to fetch nearby postal codes: ${geoError.message}`);
    }
}

function buildCarProjection() {
    return {
        _id: 1,
        current_high_bid: 1,
        endDate: 1,
        location: 1,
        vote_count: 1,
        starting_bid: 1,
        reserve_price: 1,
        reserve_met: 1,
        created_at: 1,
        is_featured: 1,
        car: {
            make: '$car.make',
            model: '$car.model',
            modelyear: '$car.modelyear',
            kilometers: '$car.kilometers',
            exteriorImages: '$car.exteriorImages',
            interiorImages: '$car.interiorImages',
            serviceDocuments: '$car.serviceDocuments',
            mechanicalImages: '$car.mechanicalImages',
            otherImages: '$car.otherImages',
            location: '$car.location'
        }
    };
}

async function executeKilometerSortQuery(listingFilter, carFilter, sortBy, skip, limitNum) {
    const sortDirection = sortBy === 'kilometers_low_to_high' ? 1 : -1;
    
    const pipeline = [
        { $match: listingFilter },
        {
            $lookup: {
                from: 'cars',
                localField: 'car',
                foreignField: '_id',
                as: 'car'
            }
        },
        { $unwind: '$car' },
        ...(Object.keys(carFilter).length > 0 ? [{
            $match: Object.keys(carFilter).reduce((acc, key) => {
                acc[`car.${key}`] = carFilter[key];
                return acc;
            }, {})
        }] : []),
        { $sort: { 'car.kilometers': sortDirection } },
        { $project: buildCarProjection() }
    ];

    const [results, countResult] = await Promise.all([
        Listing.aggregate([...pipeline, { $skip: skip }, { $limit: limitNum }]),
        Listing.aggregate([...pipeline.slice(0, -1), { $count: "total" }])
    ]);

    return {
        cards: results,
        totalCount: countResult.length > 0 ? countResult[0].total : 0
    };
}

async function executeRegularQuery(listingFilter, sortBy, skip, limitNum) {
    const sortOptions = buildSortOptions(sortBy);
    
    const [cards, totalCount] = await Promise.all([
        Listing.find(listingFilter)
            .populate({ path: 'car', select: CAR_SELECT_FIELDS })
            .select(LISTING_SELECT_FIELDS)
            .sort(sortOptions)
            .skip(skip)
            .limit(limitNum)
            .lean(),
        Listing.countDocuments(listingFilter)
    ]);

    return { cards, totalCount };
}

function sortSearchResults(listings, sortBy) {
    const sortFunctions = {
        ending_soonest: (a, b) => new Date(a.endDate) - new Date(b.endDate),
        newly_listed: (a, b) => new Date(b.created_at) - new Date(a.created_at),
        price_low_to_high: (a, b) => a.current_high_bid - b.current_high_bid,
        price_high_to_low: (a, b) => b.current_high_bid - a.current_high_bid,
        kilometers_low_to_high: (a, b) => a.car.kilometers - b.car.kilometers,
        kilometers_high_to_low: (a, b) => b.car.kilometers - a.car.kilometers,
        vote_count_desc: (a, b) => b.vote_count - a.vote_count,
        default: (a, b) => b.searchScore - a.searchScore
    };

    const sortFunction = sortFunctions[sortBy] || sortFunctions.default;
    return listings.sort(sortFunction);
}

// Controller Functions

// TODO - delete this function once frontend is updated to use new endpoints
export async function getAllListings(req, res) {
    try {
        const listings = await Listing.find().populate('car');
        res.json(listings);
    } catch (err) {
        handleError(res, err, 'Failed to fetch listings');
    }
}

export async function getListingCards(req, res) {
    try {
        // Handle postal code radius filtering
        const modifiedQuery = await handlePostalCodeFiltering(req.query);
        
        const carFilter = buildCarFilter(modifiedQuery);
        const listingFilter = buildListingFilter(modifiedQuery);
        const { pageNum, limitNum, skip } = buildPagination(modifiedQuery.page, modifiedQuery.limit);
        const { sortBy } = modifiedQuery;

        // Handle car filtering if needed
        if (Object.keys(carFilter).length > 0) {
            const carIds = await getMatchingCarIds(carFilter);
            if (carIds.length === 0) {
                return res.json(createEmptyResponse(req.query, { pageNum, limitNum }));
            }
            listingFilter.car = { $in: carIds };
        }

        // Execute query based on sort type
        const { cards, totalCount } = isKilometerSort(sortBy)
            ? await executeKilometerSortQuery(listingFilter, carFilter, sortBy, skip, limitNum)
            : await executeRegularQuery(listingFilter, sortBy, skip, limitNum);

        const transformedCards = cards.map(transformListingCard);
        const finalPagination = buildPagination(req.query.page, req.query.limit, totalCount);

        res.json({
            cards: transformedCards,
            pagination: finalPagination.pagination,
            filters_applied: {
                ...req.query,
                total_results: totalCount
            }
        });

    } catch (err) {
        if (err.message.includes('postal code') || err.message.includes('radius')) {
            return handleBadRequest(res, err.message);
        }
        handleError(res, err, 'Failed to fetch listing cards');
    }
}

export async function getNearbyListingCards(req, res) {
    try {
        const { lat, lng, limit = '50' } = req.query;

        // Validate coordinates
        if (!lat || !lng) {
            return handleBadRequest(res, 'Location required. Provide lat and lng query parameters');
        }

        const latitude = parseFloat(lat);
        const longitude = parseFloat(lng);

        if (isNaN(latitude) || isNaN(longitude)) {
            return handleBadRequest(res, 'Invalid coordinates. Lat and lng must be valid numbers');
        }

        const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 50));

        // Build aggregation pipeline
        const matchConditions = buildAggregationMatchConditions(req.query);
        const carMatchConditions = buildCarMatchConditions(req.query);

        const pipeline = [
            {
                $geoNear: {
                    near: { type: "Point", coordinates: [longitude, latitude] },
                    distanceField: "distance",
                    spherical: true,
                    maxDistance: 1000000, // 1000km in meters
                    query: matchConditions
                }
            },
            {
                $lookup: {
                    from: 'cars',
                    localField: 'car',
                    foreignField: '_id',
                    as: 'car'
                }
            },
            { $unwind: '$car' },
            ...(Object.keys(carMatchConditions).length > 0 ? [{ $match: carMatchConditions }] : []),
            {
                $project: {
                    'car.make': 1,
                    'car.model': 1,
                    'car.modelyear': 1,
                    'car.kilometers': 1,
                    'car.images': { $slice: ['$car.images', 1] },
                    current_high_bid: 1,
                    endDate: 1,
                    'location.city': 1,
                    'location.postalCode': 1,
                    vote_count: 1,
                    distance: 1,
                    starting_bid: 1,
                    reserve_price: 1,
                    reserve_met: 1,
                    created_at: 1,
                    is_featured: 1
                }
            },
            { $limit: limitNum }
        ];

        const cards = await Listing.aggregate(pipeline);
        const transformedCards = cards.map(transformNearbyListingCard);

        res.json({
            cards: transformedCards,
            total_count: transformedCards.length,
            user_location: { lat: latitude, lng: longitude },
            filters_applied: {
                ...req.query,
                sorted_by: 'geographic_distance'
            }
        });

    } catch (err) {
        handleError(res, err, 'Failed to fetch nearby listing cards');
    }
}

export async function searchListings(req, res) {
    try {
        const { q: searchQuery } = req.query;

        // Validate search query
        if (!searchQuery || searchQuery.trim() === '') {
            return handleBadRequest(res, 'Search query is required');
        }

        // Handle postal code radius filtering first
        const modifiedQuery = await handlePostalCodeFiltering(req.query);

        const { pageNum, limitNum, skip } = buildPagination(modifiedQuery.page, modifiedQuery.limit);
        const { textPipeline, regexPipeline } = buildSequentialSearchPipelines(searchQuery, modifiedQuery);

        const Car = (await import('../models/Car.js')).default;
        let matchingCars = [];
        let searchType = 'none';

        // Execute search strategy
        if (textPipeline.length > 0) {
            try {
                const textResults = await Car.aggregate([...textPipeline, { $limit: limitNum * 2 }]);
                
                if (textResults.length > 0) {
                    matchingCars = textResults;
                    searchType = 'text';
                } else {
                    matchingCars = await Car.aggregate([...regexPipeline, { $limit: limitNum * 2 }]);
                    searchType = 'regex';
                }
            } catch (textError) {
                console.warn('Text search failed, falling back to regex:', textError.message);
                matchingCars = await Car.aggregate([...regexPipeline, { $limit: limitNum * 2 }]);
                searchType = 'regex';
            }
        } else {
            matchingCars = await Car.aggregate([...regexPipeline, { $limit: limitNum * 2 }]);
            searchType = 'regex';
        }

        if (matchingCars.length === 0) {
            return res.json(createEmptyResponse(req.query, { pageNum, limitNum }));
        }

        // Build score map and find listings
        const carIds = matchingCars.map(car => car._id);
        const scoreMap = matchingCars.reduce((map, car) => {
            map[car._id.toString()] = car.searchScore || 1;
            return map;
        }, {});

        const listingFilter = buildListingFilter(modifiedQuery);
        listingFilter.car = { $in: carIds };

        const [listings, totalCount] = await Promise.all([
            Listing.find(listingFilter)
                .populate({ path: 'car', select: CAR_SELECT_FIELDS })
                .select(LISTING_SELECT_FIELDS)
                .lean(),
            Listing.countDocuments(listingFilter)
        ]);

        // Add search scores and sort
        const listingsWithScores = listings.map(listing => ({
            ...listing,
            searchScore: scoreMap[listing.car._id.toString()] || 0
        }));

        const sortedListings = sortSearchResults(listingsWithScores, req.query.sortBy);
        const paginatedListings = sortedListings.slice(skip, skip + limitNum);
        const transformedCards = paginatedListings.map(transformListingCard);
        const finalPagination = buildPagination(req.query.page, req.query.limit, totalCount);

        res.json({
            cards: transformedCards,
            pagination: finalPagination.pagination,
            search_query: searchQuery,
            search_type: searchType,
            filters_applied: {
                ...req.query,
                total_results: totalCount,
                sorted_by: req.query.sortBy || 'relevance'
            }
        });

    } catch (err) {
        if (err.message.includes('postal code') || err.message.includes('radius')) {
            return handleBadRequest(res, err.message);
        }
        console.error('Search error details:', err);
        handleError(res, err, 'Failed to search listings');
    }
}

export async function getFeaturedListing(req, res) {
    try {
        const listingFilter = { is_featured: true };

        const [cards, totalCount] = await Promise.all([
            Listing.find(listingFilter)
                .populate({ path: 'car', select: CAR_SELECT_FIELDS })
                .select(LISTING_SELECT_FIELDS)
                .lean(),
            Listing.countDocuments(listingFilter)
        ]);

        if (!cards || cards.length === 0) {
            return handleNotFound(res, 'No active featured listings available at this time');
        }

        const transformedCards = cards.map(transformListingCard);

        res.json({
            cards: transformedCards,
            filters_applied: {
                ...req.query,
                total_results: totalCount
            }
        });

    } catch (err) {
        handleError(res, err, 'Failed to fetch featured listing');
    }
}