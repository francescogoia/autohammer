import Listing from '../models/Listing.js';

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

