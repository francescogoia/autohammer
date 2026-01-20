/**
 * Data Transformation Utilities
 * 
 * These functions convert raw database objects into the format the frontend expects.
 * 
 * Why we need transforms:
 * - Database stores data in nested objects (listing.car.make, listing.location.city)
 * - Frontend needs flattened, simple objects (make, location as string)
 * - We rename fields (endDate → end_time) and format data (location object → "City, State")
 * - We extract only what's needed (first image from array, specific car fields)
 * 
 * This keeps the database structure clean while giving the frontend exactly what it needs.
 */

export function transformListingCard(listing) {
    return {
        _id: listing._id,
        make: listing.car?.make,
        model: listing.car?.model,
        year: listing.car?.modelyear,
        kilometers: listing.car?.kilometers,
        images: {
            exterior: listing.car?.exteriorImages?.slice(0, 2) || [],
            interior: listing.car?.interiorImages?.slice(0, 1) || [],
            serviceDocuments: listing.car?.serviceDocuments?.slice(0, 1) || [],
            mechanical: listing.car?.mechanicalImages?.slice(0, 1) || [],
            other: listing.car?.otherImages?.slice(0, 1) || []
        },
        current_high_bid: listing.current_high_bid,
        end_time: listing.endDate,
        location: listing.location
            ? {
                city: listing.location.city,
                postalCode: listing.location.postalCode,
                country: listing.location.country,
                coordinates: listing.location.coordinates
            }
            : undefined,
        vote_count: listing.vote_count,
        starting_bid: listing.starting_bid,
        reserve_price: listing.reserve_price,
        reserve_met: listing.reserve_met,
        created_at: listing.created_at,
        is_featured: listing.is_featured
    };
}

export function transformNearbyListingCard(listing) {
    return {
        ...transformListingCard(listing),
        distance_km: Math.round(listing.distance / 1000)
    };
}

export function transformFeaturedListing(featured) {
    return {
        _id: featured._id,
        make: featured.car?.make,
        model: featured.car?.model,
        year: featured.car?.modelyear,
        kilometers: featured.car?.kilometers,
        images: featured.car?.images?.slice(0, 5) || [], // First 5 images
        first_image: featured.car?.images?.[0] || null,
        current_high_bid: featured.current_high_bid,
        end_time: featured.endDate,
        location: `${featured.location?.city}, ${featured.location?.postalCode}`,
        vote_count: featured.vote_count,
        condition: featured.condition,
        starting_bid: featured.starting_bid,
        reserve_price: featured.reserve_price,
        reserve_met: featured.reserve_met,
        description: featured.car?.description,
        color: featured.car?.color,
        price: featured.car?.price,
        seller: featured.seller
    };
}