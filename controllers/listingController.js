import Listing from '../models/Listing.js';

// TODO - delete this file once frontend is updated to use new endpoints
// Get all listings
export async function getAllListings(req, res) {
    try {
        const listings = await Listing.find();
        res.json(listings);
    } catch (err) {
        console.error('Error fetching listings:', err);
        res.status(500).json({error: 'Failed to fetch listings'});
    }
}

// Get listing cards with filtering support (frontend handles sorting)
export async function getListingCards(req, res) {
    // extract query parameters from request
    try {
        const {
            make,
            model,
            minPrice,
            maxPrice,
            minYear,
            maxYear,
            minKilometers,
            maxKilometers,
            reserveStatus,
            page = '1',
            limit = '50'
        } = req.query;

        // Build filter object
        const filter = {status: 'active'};
        const carFilter = {};

        // Make car-related filters
        if (make) carFilter.make = new RegExp(make, 'i');
        if (model) carFilter.model = new RegExp(model, 'i');
        if (minYear || maxYear) {
            carFilter.year = {};
            if (minYear) carFilter.year.$gte = parseInt(minYear);
            if (maxYear) carFilter.year.$lte = parseInt(maxYear);
        }
        if (minKilometers || maxKilometers) {
            carFilter.kilometers = {};
            if (minKilometers) carFilter.kilometers.$gte = parseInt(minKilometers);
            if (maxKilometers) carFilter.kilometers.$lte = parseInt(maxKilometers);
        }

        // Listing-related filters
        if (minPrice || maxPrice) {
            filter.current_high_bid = {};
            if (minPrice) filter.current_high_bid.$gte = parseFloat(minPrice);
            if (maxPrice) filter.current_high_bid.$lte = parseFloat(maxPrice);
        }
        if (reserveStatus === 'met') filter.reserve_met = true;
        if (reserveStatus === 'not_met') filter.reserve_met = false;

        // Pagination
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 50));
        const skip = (pageNum - 1) * limitNum;

        if (Object.keys(carFilter).length > 0) {
            // 1. Get car IDs that match car filters
            const Car = (await import('../models/Car.js')).default;
            const matchingCars = await Car.find(carFilter).select('_id').lean();
            const carIds = matchingCars.map(car => car._id);

            if (carIds.length === 0) {
                // No cars match the filter
                return res.json({
                    cards: [],
                    pagination: {
                        current_page: pageNum,
                        total_pages: 0,
                        total_items: 0,
                        items_per_page: limitNum,
                        has_next: false,
                        has_prev: false
                    },
                    filters_applied: {...req.query}
                });
            }

            filter.car = {$in: carIds};
        }

        // Get filtered listings
        const cards = await Listing.find(filter)
            .populate({
                path: 'car',
                select: 'make model year kilometers images'
            })
            .select('current_high_bid endDate location vote_count starting_bid reserve_price reserve_met created_at')
            .skip(skip)
            .limit(limitNum)
            .lean();

        // Get total count for pagination
        const totalCount = await Listing.countDocuments(filter);

        // Transform data to match frontend requirements
        const transformedCards = cards.map(listing => ({
            _id: listing._id,
            make: listing.car?.make,
            model: listing.car?.model,
            year: listing.car?.year,
            kilometers: listing.car?.kilometers,
            first_image: listing.car?.images?.[0] || null,
            current_high_bid: listing.current_high_bid,
            end_time: listing.endDate,
            location: `${listing.location?.city}, ${listing.location?.state}`,
            vote_count: listing.vote_count,
            starting_bid: listing.starting_bid,
            reserve_price: listing.reserve_price,
            reserve_met: listing.reserve_met,
            created_at: listing.created_at
        }));

        res.json({
            cards: transformedCards,
            pagination: {
                current_page: pageNum,
                total_pages: Math.ceil(totalCount / limitNum),
                total_items: totalCount,
                items_per_page: limitNum,
                has_next: pageNum < Math.ceil(totalCount / limitNum),
                has_prev: pageNum > 1
            },
            filters_applied: {
                ...req.query,
                total_results: totalCount
            }
        });

    } catch (err) {
        console.error('Error fetching listing cards:', err);
        res.status(500).json({
            error: 'Failed to fetch listing cards',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
}

// Get listing cards sorted by geographic distance (with filtering)
export async function getNearbyListingCards(req, res) {
    try {
        const {
            lat,
            lng,
            limit = '50',
            make,
            model,
            minPrice,
            maxPrice,
            minYear,
            maxYear,
            minKilometers,
            maxKilometers,
            reserveStatus
        } = req.query;

        if (!lat || !lng) {
            return res.status(400).json({
                error: 'Location required. Provide lat and lng query parameters'
            });
        }

        const latitude = parseFloat(lat);
        const longitude = parseFloat(lng);

        if (isNaN(latitude) || isNaN(longitude)) {
            return res.status(400).json({
                error: 'Invalid coordinates. Lat and lng must be valid numbers'
            });
        }

        const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 50));

        // Build match conditions for aggregation
        const matchConditions = {status: 'active'};

        if (minPrice || maxPrice) {
            matchConditions.current_high_bid = {};
            if (minPrice) matchConditions.current_high_bid.$gte = parseFloat(minPrice);
            if (maxPrice) matchConditions.current_high_bid.$lte = parseFloat(maxPrice);
        }
        if (reserveStatus === 'met') matchConditions.reserve_met = true;
        if (reserveStatus === 'not_met') matchConditions.reserve_met = false;

        const pipeline = [
            {$match: matchConditions},
            {
                $geoNear: {
                    near: {
                        type: "Point",
                        coordinates: [longitude, latitude]
                    },
                    distanceField: "distance",
                    spherical: true,
                    maxDistance: 1000000 // 1000km in meters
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

        // Add car-related match conditions after lookup
        const carMatchConditions = {};
        if (make) carMatchConditions['car.make'] = new RegExp(make, 'i');
        if (model) carMatchConditions['car.model'] = new RegExp(model, 'i');
        if (minYear || maxYear) {
            carMatchConditions['car.year'] = {};
            if (minYear) carMatchConditions['car.year'].$gte = parseInt(minYear);
            if (maxYear) carMatchConditions['car.year'].$lte = parseInt(maxYear);
        }
        if (minKilometers || maxKilometers) {
            carMatchConditions['car.kilometers'] = {};
            if (minKilometers) carMatchConditions['car.kilometers'].$gte = parseInt(minKilometers);
            if (maxKilometers) carMatchConditions['car.kilometers'].$lte = parseInt(maxKilometers);
        }

        if (Object.keys(carMatchConditions).length > 0) {
            pipeline.push({$match: carMatchConditions});
        }

        pipeline.push(
            {
                $project: {
                    'car.make': 1,
                    'car.model': 1,
                    'car.year': 1,
                    'car.kilometers': 1,
                    'car.images': {$slice: ['$car.images', 1]},
                    current_high_bid: 1,
                    endDate: 1,
                    'location.city': 1,
                    'location.state': 1,
                    vote_count: 1,
                    distance: 1,
                    starting_bid: 1,
                    reserve_price: 1,
                    reserve_met: 1,
                    created_at: 1
                }
            },
            {$limit: limitNum}
        );

        const cards = await Listing.aggregate(pipeline);

        // Transform data to match frontend requirements
        const transformedCards = cards.map(listing => ({
            _id: listing._id,
            make: listing.car?.make,
            model: listing.car?.model,
            year: listing.car?.year,
            kilometers: listing.car?.kilometers,
            first_image: listing.car?.images?.[0] || null,
            current_high_bid: listing.current_high_bid,
            end_time: listing.endDate,
            location: `${listing.location?.city}, ${listing.location?.state}`,
            vote_count: listing.vote_count,
            starting_bid: listing.starting_bid,
            reserve_price: listing.reserve_price,
            reserve_met: listing.reserve_met,
            created_at: listing.created_at,
            distance_km: Math.round(listing.distance / 1000)
        }));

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
        console.error('Error fetching nearby listing cards:', err);
        res.status(500).json({
            error: 'Failed to fetch nearby listing cards',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
}

// Get featured listing with extended data
export async function getFeaturedListing(req, res) {
    try {
        const featured = await Listing.getFeaturedData();

        if (!featured) {
            return res.status(404).json({
                error: 'No featured listing found',
                message: 'No active featured listings available at this time'
            });
        }

        // Transform data to match frontend requirements
        const transformedFeatured = {
            _id: featured._id,
            make: featured.car?.make,
            model: featured.car?.model,
            year: featured.car?.year,
            kilometers: featured.car?.kilometers,
            images: featured.car?.images?.slice(0, 5) || [], // First 5 images
            first_image: featured.car?.images?.[0] || null,
            current_high_bid: featured.current_high_bid,
            end_time: featured.endDate,
            location: `${featured.location?.city}, ${featured.location?.state}`,
            vote_count: featured.vote_count,
            starting_bid: featured.starting_bid,
            reserve_price: featured.reserve_price,
            reserve_met: featured.reserve_met,
            description: featured.car?.description,
            color: featured.car?.color,
            price: featured.car?.price,
            seller: featured.seller
        };

        res.json(transformedFeatured);

    } catch (err) {
        console.error('Error fetching featured listing:', err);
        res.status(500).json({
            error: 'Failed to fetch featured listing',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
}

