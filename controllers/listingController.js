import Listing from '../models/Listing.js';
import {
    buildCarFilter,
    buildListingFilter,
    buildAggregationMatchConditions,
    buildCarMatchConditions
} from '../utils/filterBuilder.js';
import {
    transformListingCard,
    transformNearbyListingCard,
} from '../utils/listingDataTransformer.js';
import {buildPagination, createEmptyResponse} from '../utils/pagination.js';
import {handleError, handleNotFound, handleBadRequest} from '../utils/errorHandler.js';
import {getMatchingCarIds} from '../utils/carHelpers.js';

// Helper function to build sorting options
function buildSortOptions(sortBy) {
    const sortOptions = {};
    
    switch (sortBy) {
        case 'ending_soonest':
            sortOptions.endDate = 1; // Ascending (earliest first)
            break;
        case 'newly_listed':
            sortOptions.created_at = -1; // Descending (newest first)
            break;
        case 'price_low_to_high':
            sortOptions.current_high_bid = 1; // Ascending
            break;
        case 'price_high_to_low':
            sortOptions.current_high_bid = -1; // Descending
            break;
        case 'kilometers_low_to_high':
            // This requires a more complex aggregation since kilometers is in the car document
            return { 'car.kilometers': 1 };
        case 'kilometers_high_to_low':
            // This requires a more complex aggregation since kilometers is in the car document
            return { 'car.kilometers': -1 };
        default:
            // Default to ending soonest
            sortOptions.endDate = 1;
    }
    
    return sortOptions;
}

// TODO - delete this function once frontend is updated to use new endpoints
export async function getAllListings(req, res) {
    try {
        const listings = await Listing.find().populate('car');
        res.json(listings);
    } catch (err) {
        handleError(res, err, 'Failed to fetch listings');
    }
}

// Get listing cards with filtering and sorting support
export async function getListingCards(req, res) {
    try {
        const carFilter = buildCarFilter(req.query);
        const listingFilter = buildListingFilter(req.query);
        const {pageNum, limitNum, skip} = buildPagination(req.query.page, req.query.limit);

        // Handle car filtering if needed
        if (Object.keys(carFilter).length > 0) {
            const carIds = await getMatchingCarIds(carFilter);

            if (carIds.length === 0) {
                return res.json(createEmptyResponse(req.query, {pageNum, limitNum}));
            }

            listingFilter.car = {$in: carIds};
        }

        // Build sorting options
        const sortOptions = buildSortOptions(req.query.sortBy);

        // Execute queries in parallel for better performance
        const [cards, totalCount] = await Promise.all([
            Listing.find(listingFilter)
                .populate({
                    path: 'car', // populate prev only referenced car field with
                    select: 'make model modelyear kilometers exteriorImages interiorImages serviceDocuments mechanicalImages otherImages location' // the actual car data we select here
                })
                .select('current_high_bid endDate location vote_count starting_bid reserve_price reserve_met created_at is_featured')
                .sort(sortOptions)
                .skip(skip)
                .limit(limitNum)
                .lean(),
            Listing.countDocuments(listingFilter)
        ]);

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

        console.log("Listing cards response sent successfully:", transformedCards);

    } catch (err) {
        handleError(res, err, 'Failed to fetch listing cards');
    }
}

// Get listing cards sorted by geographic distance (with filtering)
export async function getNearbyListingCards(req, res) {
    try {
        const {lat, lng, limit = '50'} = req.query;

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

        // Build aggregation pipeline - $geoNear MUST be first stage
        const matchConditions = buildAggregationMatchConditions(req.query);
        const carMatchConditions = buildCarMatchConditions(req.query);

        const pipeline = [
            {
                $geoNear: {
                    near: {
                        type: "Point",
                        coordinates: [longitude, latitude]
                    },
                    distanceField: "distance",
                    spherical: true,
                    maxDistance: 1000000, // 1000km in meters
                    query: matchConditions // Apply listing filters here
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
            {$unwind: '$car'}
        ];

        // Add car filtering if needed
        if (Object.keys(carMatchConditions).length > 0) {
            pipeline.push({$match: carMatchConditions});
        }

        // Add projection and limit
        pipeline.push(
            {
                $project: {
                    'car.make': 1,
                    'car.model': 1,
                    'car.modelyear': 1,
                    'car.kilometers': 1,
                    'car.images': {$slice: ['$car.images', 1]},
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
            {$limit: limitNum}
        );

        const cards = await Listing.aggregate(pipeline);
        const transformedCards = cards.map(transformNearbyListingCard);

        res.json({
            cards: transformedCards,
            total_count: transformedCards.length,
            user_location: {lat: latitude, lng: longitude},
            filters_applied: {
                ...req.query,
                sorted_by: 'geographic_distance'
            }
        });

    } catch (err) {
        handleError(res, err, 'Failed to fetch nearby listing cards');
    }
}

// Get featured listing with extended data
export async function getFeaturedListing(req, res) {
    try {
        // filter listings for only featured
        let listingFilter = {is_featured: 'true'}

        const [cards, totalCount] = await Promise.all([
            Listing.find(listingFilter)
                .populate({
                    path: 'car', // populate the prev referenced car field with
                    select: 'make model modelyear kilometers exteriorImages interiorImages serviceDocuments mechanicalImages otherImages' // the actual car data we select here
                })
                .select('current_high_bid endDate location vote_count starting_bid reserve_price reserve_met created_at is_featured')
                .lean(), // instead of mongoose document objects we only plain js object
            Listing.countDocuments(listingFilter)
        ]);

        // handle no entries available
        if (!cards || cards.length === 0) {
            return handleNotFound(res, 'No active featured listings available at this time');
        }

        // transform featured card data for each Arr entry
        const transformedCards = cards.map(transformListingCard)

        // send response
        res.json({
            cards: transformedCards,
            filters_applied: {
                ...req.query,
                total_results: totalCount
            }
        });

        // console.log("Featured listing response sent successfully:", transformedCards);

    } catch (err) {
        handleError(res, err, 'Failed to fetch featured listing');
    }
}