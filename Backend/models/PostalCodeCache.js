import mongoose from 'mongoose';

const postalCodeCacheSchema = new mongoose.Schema({
    postalCode: {
        type: String,
        required: true,
        minLength: 5,
        maxLength: 5,
        validate: {
            validator: function(v) {
                return /^\d{5}$/.test(v);
            },
            message: 'Postal code must be exactly 5 digits'
        }
    },
    radius: {
        type: Number,
        required: true,
        min: 1,
        max: 30
    },
    nearbyPostalCodes: [{
        type: String,
        minLength: 5,
        maxLength: 5
    }],
    lastUpdated: {
        type: Date,
        default: Date.now
    },
    expiresAt: {
        type: Date,
        default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        index: { expireAfterSeconds: 0 } // MongoDB TTL index
    },
    requestCount: {
        type: Number,
        default: 1,
        min: 1
    }
}, {
    timestamps: true
});

// Compound index for efficient lookups
postalCodeCacheSchema.index({ postalCode: 1, radius: 1 }, { unique: true });

// Index on expiresAt for TTL (automatic deletion)
postalCodeCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Index on lastUpdated for maintenance queries
postalCodeCacheSchema.index({ lastUpdated: 1 });

// Static method to find cached entry
postalCodeCacheSchema.statics.findCached = function(postalCode, radius) {
    return this.findOne({ 
        postalCode: postalCode, 
        radius: radius,
        expiresAt: { $gt: new Date() } // Only return non-expired entries
    });
};

// Static method to cache postal codes
postalCodeCacheSchema.statics.cachePostalCodes = async function(postalCode, radius, nearbyPostalCodes) {
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days from now
    
    return this.findOneAndUpdate(
        { postalCode: postalCode, radius: radius },
        {
            $set: {
                nearbyPostalCodes: nearbyPostalCodes,
                lastUpdated: new Date(),
                expiresAt: expiresAt
            },
            $inc: { requestCount: 1 }
        },
        { 
            upsert: true, 
            new: true,
            setDefaultsOnInsert: true 
        }
    );
};

// Static method to get cache statistics
postalCodeCacheSchema.statics.getCacheStats = async function() {
    const now = new Date();
    
    const [totalEntries, validEntries, expiredEntries, totalRequests] = await Promise.all([
        this.countDocuments({}),
        this.countDocuments({ expiresAt: { $gt: now } }),
        this.countDocuments({ expiresAt: { $lte: now } }),
        this.aggregate([
            { $group: { _id: null, totalRequests: { $sum: '$requestCount' } } }
        ])
    ]);

    return {
        totalEntries,
        validEntries,
        expiredEntries,
        totalRequests: totalRequests[0]?.totalRequests || 0,
        hitRate: totalRequests[0]?.totalRequests > 0 
            ? ((totalRequests[0].totalRequests - totalEntries) / totalRequests[0].totalRequests * 100).toFixed(2) 
            : 0
    };
};

// Static method to clean up expired entries manually
postalCodeCacheSchema.statics.cleanupExpired = function() {
    return this.deleteMany({ expiresAt: { $lte: new Date() } });
};

// Instance method to check if entry is expired
postalCodeCacheSchema.methods.isExpired = function() {
    return this.expiresAt <= new Date();
};

// Instance method to refresh expiry
postalCodeCacheSchema.methods.refreshExpiry = function() {
    this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    this.lastUpdated = new Date();
    return this.save();
};

export default mongoose.model('PostalCodeCache', postalCodeCacheSchema);