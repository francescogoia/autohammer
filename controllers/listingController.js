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
import {buildPagination, createEmptyResponse} from '../utils/pagination.js';
import {handleError, handleNotFound, handleBadRequest} from '../utils/errorHandler.js';
import {getMatchingCarIds} from '../utils/carHelpers.js';
import geonamesService from '../services/geonamesService.js';
import GermanZipCodeValidator from '../utils/germanZipCodeValidator.js';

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
            return {'car.kilometers': 1};
        case 'kilometers_high_to_low':
            // This requires a more complex aggregation since kilometers is in the car document
            return {'car.kilometers': -1};
        case 'vote_count_desc':
            sortOptions.vote_count = -1; // Descending (highest votes first)
            break;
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
        // Handle postal code radius filtering
        let modifiedQuery = { ...req.query };
        
        // If postalCode and radius are provided, fetch nearby postal codes
        if (req.query.postalCode && req.query.radius) {
            const { postalCode, radius } = req.query;
            
            // Validate inputs
            if (!GermanZipCodeValidator.isValid(postalCode)) {
                return handleBadRequest(res, 'Invalid German postal code. Must be 5 digits between 01001 and 99998');
            }
            
            const radiusNum = Number(radius);
            if (!GermanZipCodeValidator.isValidRadius(radiusNum)) {
                return handleBadRequest(res, 'Invalid radius. Must be between 1 and 30 kilometers');
            }
            
            try {
                // Get nearby postal codes
                const nearbyPostalCodes = await geonamesService.getNearbyPostalCodes(postalCode, radiusNum);
                
                // Add postal codes to the query for filtering
                modifiedQuery.postalCodes = nearbyPostalCodes;
                
                // Remove the original postalCode and radius from query to avoid conflicts
                delete modifiedQuery.postalCode;
                delete modifiedQuery.radius;
                
            } catch (geoError) {
                console.error('Error fetching nearby postal codes:', geoError);
                return handleBadRequest(res, `Failed to fetch nearby postal codes: ${geoError.message}`);
            }
        }
        
        const carFilter = buildCarFilter(modifiedQuery);
        const listingFilter = buildListingFilter(modifiedQuery);
        const {pageNum, limitNum, skip} = buildPagination(modifiedQuery.page, modifiedQuery.limit);
        const sortBy = modifiedQuery.sortBy;

        // Handle car filtering if needed
        if (Object.keys(carFilter).length > 0) {
            const carIds = await getMatchingCarIds(carFilter);

            if (carIds.length === 0) {
                return res.json(createEmptyResponse(req.query, {pageNum, limitNum}));
            }

            listingFilter.car = {$in: carIds};
        }

        let cards, totalCount;

        // Check if we need to sort by kilometers (requires aggregation)
        if (sortBy === 'kilometers_low_to_high' || sortBy === 'kilometers_high_to_low') {
            // Use aggregation pipeline for kilometers sorting
            const sortDirection = sortBy === 'kilometers_low_to_high' ? 1 : -1;

            const pipeline = [
                // Match listings based on filters
                {$match: listingFilter},

                // Lookup car data
                {
                    $lookup: {
                        from: 'cars',
                        localField: 'car',
                        foreignField: '_id',
                        as: 'car'
                    }
                },

                // Unwind car array (since populate gives us single object)
                {$unwind: '$car'},

                // Add any car filtering if needed
                ...(Object.keys(carFilter).length > 0 ? [{
                    $match: Object.keys(carFilter).reduce((acc, key) => {
                        acc[`car.${key}`] = carFilter[key];
                        return acc;
                    }, {})
                }] : []),

                // Sort by car kilometers
                {$sort: {'car.kilometers': sortDirection}},

                // Project to match the structure expected by transformListingCard
                {
                    $project: {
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
                    }
                }
            ];

            // Execute aggregation with pagination
            const [aggregationResult, countResult] = await Promise.all([
                Listing.aggregate([
                    ...pipeline,
                    {$skip: skip},
                    {$limit: limitNum}
                ]),
                Listing.aggregate([
                    ...pipeline.slice(0, -1), // Remove projection for count
                    {$count: "total"}
                ])
            ]);

            cards = aggregationResult;
            totalCount = countResult.length > 0 ? countResult[0].total : 0;

        } else {
            // Use regular query for non-kilometers sorting
            const sortOptions = buildSortOptions(sortBy);

            // Execute queries in parallel for better performance
            [cards, totalCount] = await Promise.all([
                Listing.find(listingFilter)
                    .populate({
                        path: 'car',
                        select: 'make model modelyear kilometers exteriorImages interiorImages serviceDocuments mechanicalImages otherImages location'
                    })
                    .select('current_high_bid endDate location vote_count starting_bid reserve_price reserve_met created_at is_featured')
                    .sort(sortOptions)
                    .skip(skip)
                    .limit(limitNum)
                    .lean(),
                Listing.countDocuments(listingFilter)
            ]);
        }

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

// Search listings using sequential search strategy to avoid MongoDB OR+TEXT limitation
export async function searchListings(req, res) {
    try {
        const {q: searchQuery, limit = '20', page = '1'} = req.query;

        // Validate search query
        if (!searchQuery || searchQuery.trim() === '') {
            return handleBadRequest(res, 'Search query is required');
        }

        const {pageNum, limitNum, skip} = buildPagination(req.query.page, req.query.limit);

        // Get sequential search pipelines with filter parameters
        const {textPipeline, regexPipeline} = buildSequentialSearchPipelines(searchQuery, req.query);

        const Car = (await import('../models/Car.js')).default;
        let matchingCars = [];
        let searchType = 'none';

        // Sequential search strategy
        if (textPipeline.length > 0) {
            // Try text search first
            try {
                const textResults = await Car.aggregate([
                    ...textPipeline,
                    {$limit: limitNum * 2} // Get extra results for better selection
                ]);

                if (textResults.length > 0) {
                    matchingCars = textResults;
                    searchType = 'text';
                } else {
                    // Fallback to regex search if no text results
                    matchingCars = await Car.aggregate([
                        ...regexPipeline,
                        {$limit: limitNum * 2}
                    ]);
                    searchType = 'regex';
                }
            } catch (textError) {
                console.warn('Text search failed, falling back to regex:', textError.message);
                // Fallback to regex search
                matchingCars = await Car.aggregate([
                    ...regexPipeline,
                    {$limit: limitNum * 2}
                ]);
                searchType = 'regex';
            }
        } else {
            // Short queries: use only regex
            matchingCars = await Car.aggregate([
                ...regexPipeline,
                {$limit: limitNum * 2}
            ]);
            searchType = 'regex';
        }

        if (matchingCars.length === 0) {
            return res.json(createEmptyResponse(req.query, {pageNum, limitNum}));
        }

        // Extract car IDs and create a score map
        const carIds = matchingCars.map(car => car._id);
        const scoreMap = matchingCars.reduce((map, car) => {
            map[car._id.toString()] = car.searchScore || 1;
            return map;
        }, {});

        // Build listing filter
        const listingFilter = buildListingFilter(req.query);
        listingFilter.car = {$in: carIds};

        // Find listings and add search scores
        const [listings, totalCount] = await Promise.all([
            Listing.find(listingFilter)
                .populate({
                    path: 'car',
                    select: 'make model modelyear kilometers exteriorImages interiorImages serviceDocuments mechanicalImages otherImages location'
                })
                .select('current_high_bid endDate location vote_count starting_bid reserve_price reserve_met created_at is_featured')
                .lean(),
            Listing.countDocuments(listingFilter)
        ]);

        // Add search scores
        const listingsWithScores = listings.map(listing => ({
            ...listing,
            searchScore: scoreMap[listing.car._id.toString()] || 0
        }));

        // Apply sorting based on sortBy parameter
        const sortBy = req.query.sortBy;
        let sortedListings;

        if (sortBy && sortBy !== 'relevance') {
            // Sort by specified parameter
            switch (sortBy) {
                case 'ending_soonest':
                    sortedListings = listingsWithScores.sort((a, b) => new Date(a.endDate) - new Date(b.endDate));
                    break;
                case 'newly_listed':
                    sortedListings = listingsWithScores.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                    break;
                case 'price_low_to_high':
                    sortedListings = listingsWithScores.sort((a, b) => a.current_high_bid - b.current_high_bid);
                    break;
                case 'price_high_to_low':
                    sortedListings = listingsWithScores.sort((a, b) => b.current_high_bid - a.current_high_bid);
                    break;
                case 'kilometers_low_to_high':
                    sortedListings = listingsWithScores.sort((a, b) => a.car.kilometers - b.car.kilometers);
                    break;
                case 'kilometers_high_to_low':
                    sortedListings = listingsWithScores.sort((a, b) => b.car.kilometers - a.car.kilometers);
                    break;
                case 'vote_count_desc':
                    sortedListings = listingsWithScores.sort((a, b) => b.vote_count - a.vote_count);
                    break;
                default:
                    // Default to relevance sorting
                    sortedListings = listingsWithScores.sort((a, b) => b.searchScore - a.searchScore);
            }
        } else {
            // Default to relevance sorting
            sortedListings = listingsWithScores.sort((a, b) => b.searchScore - a.searchScore);
        }

        // Apply pagination to sorted results
        const paginatedListings = sortedListings.slice(skip, skip + limitNum);

        // Transform listings
        const transformedCards = paginatedListings.map(transformListingCard);
        const finalPagination = buildPagination(req.query.page, req.query.limit, totalCount);

        res.json({
            cards: transformedCards,
            pagination: finalPagination.pagination,
            search_query: searchQuery,
            search_type: searchType, // Debugging info
            filters_applied: {
                ...req.query,
                total_results: totalCount,
                sorted_by: sortBy || 'relevance'
            }
        });

    } catch (err) {
        console.error('Search error details:', err);
        handleError(res, err, 'Failed to search listings');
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