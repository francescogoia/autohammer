import mongoose from 'mongoose';

// QA schema
const qaSchema = new mongoose.Schema({
    question_user_ID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    question: {
        type: String,
        required: true,
        trim: true
    },
    answer: {
        type: String,
        default: '',
        trim: true
    },
    vote_count: {
        type: Number,
        default: 0,
        min: 0
    },
    asked_at: {
        type: Date,
        default: Date.now
    },
    answered_at: {
        type: Date,
        default: null
    },
    voters: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        vote: {
            type: Number, // 1 for upvote, -1 for downvote
            enum: [1, -1],
            required: true,
        }
    }]
}, { timestamps: true });


const listingSchema = new mongoose.Schema({
    // Car Reference
    car: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Car',
        required: true
    },

    // Location
    location: {
        city: {
            type: String,
            required: true,
            trim: true
        },
        postalCode: {
            type: String,
            required: true,
            trim: true
        },
        country: {
            type: String,
            required: true,
            trim: true
        },
        coordinates: {
            latitude: Number,
            longitude: Number
        }
    },

    // TODO
    // Auction Status
    // AN i added tranferred
    status: {
        type: String,
        enum: ['draft', 'pending_approval', 'pending_stripe', 'active', 'ended', 'sold', 'rejected'],
        default: 'pending_approval',
        required: true
    },
    stripeVerified: {
        type: Boolean,
        default: false
    },
    approvalNotes: {
        type: String,
        default: '',
        trim: true
    },

    // Auction Timing
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true,
        validate: {
            validator: function (v) {
                return v > this.startDate;
            },
            message: 'End date must be after start date'
        }
    },

    // Pricing
    starting_bid: {
        type: Number,
        required: true,
        min: 0
    },
    current_high_bid: {
        type: Number,
        default: function () {
            return this.starting_bid;
        }
    },
    current_high_bidder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    bid_history: [{
        bid_amount: { type: Number, required: true },
        bidder: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        bid_time: { type: Date, default: Date.now }
    }],
    reserve_price: {
        type: Number,
        min: 0
    },
    reserve_met: {
        type: Boolean,
        default: false
    },

    // Engagement Metrics
    vote_count: {
        type: Number,
        default: 0,
        min: 0
    },
    voters: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        vote: {
            type: Number, // 1 for upvote, -1 for downvote
            enum: [1, -1],
            required: true,
        }
    }],
    view_count: {
        type: Number,
        default: 0,
        min: 0
    },

    // Seller Information
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    // Featured Status
    is_featured: {
        type: Boolean,
        default: false
    },
    featured_until: Date,

    // Timestamps
    created_at: {
        type: Date,
        default: Date.now
    },
    updated_at: {
        type: Date,
        default: Date.now
    },
    qa: [qaSchema], // Array of Q&A objects

    //Bid Payment
    payment: {
        paymentIntentId: {
            type: String,
            required: false,
        },
        amount: {
            type: Number, // in cents
            required: false,
        },
        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: false,
        },
        buyerConfirmed: {
            type: Boolean,
            default: false,
        },
        sellerConfirmed: {
            type: Boolean,
            default: false,
        },
        status: {
            type: String,
            enum: ['authorized', 'captured', 'canceled'],
            default: 'authorized',
        },
        confirmedAt: Date,
    }
 
    
}, {
    timestamps: {createdAt: 'created_at', updatedAt: 'updated_at'}
});



// Indexes for optimal performance: MongoDB indexes automatically uses best index for filtering and sorting
listingSchema.index({status: 1, endDate: 1}); // first index for active listings sorted by end date
listingSchema.index({current_high_bid: -1});
listingSchema.index({vote_count: -1});
listingSchema.index({starting_bid: 1});
listingSchema.index({created_at: -1});
listingSchema.index({is_featured: 1, featured_until: -1});
listingSchema.index({'location.coordinates': '2dsphere'});
listingSchema.index({seller: 1});
listingSchema.index({car: 1});

// Virtual for time remaining
listingSchema.virtual('time_remaining').get(function () {
    if (this.status !== 'active') return 0;
    const now = new Date();
    const remaining = this.endDate - now;
    return Math.max(0, remaining);
});

// Virtual for end_time (alias for endDate for frontend compatibility)
listingSchema.virtual('end_time').get(function () {
    return this.endDate;
});

// STATIC METHODS AKA PREBUILT QUERIES
// Static method to get card data with populated car fields
listingSchema.statics.getCardData = function (sortBy = 'time_remaining', page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    // Define sort options
    const sortOptions = {
        'time_remaining': {endDate: 1},
        'current_bid': {current_high_bid: -1},
        'year': {'car.year': -1},
        'alphabetical': {'car.make': 1, 'car.model': 1},
        'popular': {vote_count: -1},
        'mileage': {'car.kilometers': 1},
        'starting_bid': {starting_bid: 1},
        'recently_added': {created_at: -1},
        'reserve_status': {reserve_met: -1}
    };

    const sort = sortOptions[sortBy] || sortOptions['time_remaining'];

    return this.find({status: 'active'})
        .populate({
            path: 'car',
            select: 'make model year kilometers images' // only select necessary fields for displaying cards //TODO: change depending on frontend needs
        })
        .select('current_high_bid endDate location vote_count is_featured starting_bid reserve_price reserve_met')
        .sort(sort)
        .skip(skip) // paginates results according to page
        .limit(limit) // and limit
        .lean();
};

// Static method to get featured listing data
listingSchema.statics.getFeaturedData = function () {
    return this.findOne({
        status: 'active',
        is_featured: true,
        $or: [
            {featured_until: {$gte: new Date()}},
            {featured_until: {$exists: false}}
        ]
    })
        .populate({
            path: 'car',
            select: 'make model year kilometers images description color price' // TODO: change according to car schema
        })
        .select('current_high_bid endDate location vote_count starting_bid reserve_price reserve_met seller')
        .lean();
};

export default mongoose.model('Listing', listingSchema);