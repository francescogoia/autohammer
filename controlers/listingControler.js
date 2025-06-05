import Listing from '../models/Listing.js';

// Get all listings
const getAllListings = async (req, res) => {
    try {
        const listings = await Listing.find();
        res.json(listings);
    } catch (err) {
        res.status(500).json({error: 'Failed to fetch listings'});
    }
};

module.exports = getAllListings;