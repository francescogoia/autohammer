import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema({
    status: [{
        type: String, // or a separate ListingStatus schema or enum, if you define it elsewhere
        required: true
    }],
    vote_count: {
        type: Number,
        default: 0,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    startDate: {
        type: Date,
        required: true
    },
    currentPrice: {
        type: Number,
        required: true
    },
    reserve_price: {
        type: Number,
        required: false
    }
});

export default mongoose.model('Listing', listingSchema);