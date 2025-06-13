// Utility functions for transforming data for frontend

export function transformListingCard(listing) {
    return {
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
        year: featured.car?.year,
        kilometers: featured.car?.kilometers,
        images: featured.car?.images?.slice(0, 5) || [], // First 5 images
        first_image: featured.car?.images?.[0] || null,
        current_high_bid: featured.current_high_bid,
        end_time: featured.endDate,
        location: `${featured.location?.city}, ${featured.location?.state}`,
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