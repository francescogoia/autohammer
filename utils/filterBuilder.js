// Utility functions for building MongoDB filters

export function buildSearchFilter(searchQuery) {
    if (!searchQuery || searchQuery.trim() === '') {
        return {};
    }

    // MongoDB text search already uses AND logic by default for multiple words
    // To ensure AND behavior, we wrap each word in quotes
    const trimmedQuery = searchQuery.trim();
    const words = trimmedQuery.split(/\s+/);
    const andQuery = words.map(word => `"${word}"`).join(' ');

    return {
        $text: {
            $search: andQuery,
            $caseSensitive: false,
            $diacriticSensitive: false
        }
    };
}

// Enhanced search filter that uses text search only (avoiding MongoDB OR limitation)
export function buildEnhancedSearchFilter(searchQuery) {
    if (!searchQuery || searchQuery.trim() === '') {
        return {};
    }

    const trimmedQuery = searchQuery.trim();
    const queryLength = trimmedQuery.length;
    
    // For very short queries (1-2 chars), use only regex to avoid too many results
    if (queryLength <= 2) {
        return buildRegexSearchFilter(trimmedQuery);
    }
    
    // For medium to long queries, use text search only (regex fallback handled separately)
    return buildSearchFilter(trimmedQuery);
}

// Build regex-based search filter for partial matching
function buildRegexSearchFilter(searchQuery) {
    const words = searchQuery.trim().split(/\s+/);
    
    if (words.length === 1) {
        // Single word search - use OR logic across fields
        const escapedQuery = words[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regexPattern = new RegExp(escapedQuery, 'i');
        
        return {
            $or: [
                { make: regexPattern },
                { model: regexPattern },
                { title: regexPattern },
                { description: regexPattern },
                { options: { $in: [regexPattern] } },
                { 'location.city': regexPattern }
            ]
        };
    } else {
        // Multiple words - use AND logic
        // Each word must appear in at least one of the fields
        const wordConditions = words.map(word => {
            const escapedWord = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const wordRegex = new RegExp(escapedWord, 'i');
            
            return {
                $or: [
                    { make: wordRegex },
                    { model: wordRegex },
                    { title: wordRegex },
                    { description: wordRegex },
                    { options: { $in: [wordRegex] } },
                    { 'location.city': wordRegex }
                ]
            };
        });
        
        // All word conditions must be met (AND logic)
        return {
            $and: wordConditions
        };
    }
}

// Sequential search strategy to avoid MongoDB OR+TEXT limitation
export function buildSequentialSearchPipelines(searchQuery, queryParams = {}) {
    if (!searchQuery || searchQuery.trim() === '') {
        return { textPipeline: [], regexPipeline: [] };
    }

    const trimmedQuery = searchQuery.trim();
    const queryLength = trimmedQuery.length;
    
    // Build car filter conditions from query parameters
    const carFilterConditions = buildCarFilterConditions(queryParams);
    
    // For very short queries, only use regex
    if (queryLength <= 2) {
        const pipeline = [
            { $match: buildRegexSearchFilter(trimmedQuery) }
        ];
        
        // Add car filter conditions if any exist
        if (Object.keys(carFilterConditions).length > 0) {
            pipeline.push({ $match: carFilterConditions });
        }
        
        pipeline.push(
            { $addFields: { searchScore: 5 } }, // Base score for regex matches
            { $sort: { searchScore: -1 } }
        );
        
        return {
            textPipeline: [],
            regexPipeline: pipeline
        };
    }
    
    // For longer queries, prepare both pipelines for sequential execution
    const textPipeline = [
        { $match: buildSearchFilter(trimmedQuery) }
    ];
    
    // Add car filter conditions to text pipeline
    if (Object.keys(carFilterConditions).length > 0) {
        textPipeline.push({ $match: carFilterConditions });
    }
    
    textPipeline.push(
        { $addFields: { 
            searchScore: { $multiply: [{ $meta: "textScore" }, 10] },
            searchType: "text"
        }},
        { $sort: { searchScore: -1 } }
    );
    
    const regexPipeline = [
        { $match: buildRegexSearchFilter(trimmedQuery) }
    ];
    
    // Add car filter conditions to regex pipeline
    if (Object.keys(carFilterConditions).length > 0) {
        regexPipeline.push({ $match: carFilterConditions });
    }
    
    regexPipeline.push(
        { $addFields: { 
            searchScore: 3, // Simple fixed score for regex matches
            searchType: "regex"
        }},
        { $sort: { searchScore: -1 } }
    );
    
    return { textPipeline, regexPipeline };
}

// Helper function to build car filter conditions for aggregation pipelines
function buildCarFilterConditions(query) {
    const conditions = {};
    const { make, model, minYear, maxYear, minKilometers, maxKilometers, minPower, maxPower, transmission, fuel, postalCodes } = query;
    
    // Note: We don't include text search here as it's handled separately
    if (make) conditions.make = new RegExp(make.split(',').join('|'), 'i');
    if (model) conditions.model = new RegExp(model.split(',').join('|'), 'i');
    
    if (minYear || maxYear) {
        conditions.modelyear = {};
        if (minYear) conditions.modelyear.$gte = parseInt(minYear);
        if (maxYear) conditions.modelyear.$lte = parseInt(maxYear);
    }
    
    if (minKilometers || maxKilometers) {
        conditions.kilometers = {};
        if (minKilometers) conditions.kilometers.$gte = parseInt(minKilometers);
        if (maxKilometers) conditions.kilometers.$lte = parseInt(maxKilometers);
    }
    
    if (minPower || maxPower) {
        conditions.power = {};
        if (minPower) conditions.power.$gte = parseInt(minPower);
        if (maxPower) conditions.power.$lte = parseInt(maxPower);
    }
    
    if (transmission) {
        const transmissionValues = transmission.split(',').map(t => t.trim());
        conditions.transmission = new RegExp(transmissionValues.join('|'), 'i');
    }
    if (fuel) {
        const fuelValues = fuel.split(',').map(f => f.trim());
        conditions.fueltype = new RegExp(fuelValues.join('|'), 'i');
    }
    
    // Add postal codes filter
    if (postalCodes) {
        const postalCodesArray = Array.isArray(postalCodes) 
            ? postalCodes 
            : postalCodes.split(',').map(pc => pc.trim());
        conditions['location.postalCode'] = { $in: postalCodesArray };
    }
    
    return conditions;
}


export function buildCarFilter(query) {
    const carFilter = {};
    const { make, model, minYear, maxYear, minKilometers, maxKilometers, minPower, maxPower, transmission, fuel, q: searchQuery, postalCodes } = query;
    
    // Add enhanced text search if search query is provided
    if (searchQuery) {
        Object.assign(carFilter, buildEnhancedSearchFilter(searchQuery));
    } else {
        // Only use RegExp filters if no text search is provided (for backwards compatibility)
        if (make) carFilter.make = new RegExp(make, 'i');
        if (model) carFilter.model = new RegExp(model, 'i');
    }
    
    if (minYear || maxYear) {
        carFilter.modelyear = {};
        if (minYear) carFilter.modelyear.$gte = parseInt(minYear);
        if (maxYear) carFilter.modelyear.$lte = parseInt(maxYear);
    }
    
    if (minKilometers || maxKilometers) {
        carFilter.kilometers = {};
        if (minKilometers) carFilter.kilometers.$gte = parseInt(minKilometers);
        if (maxKilometers) carFilter.kilometers.$lte = parseInt(maxKilometers);
    }
    
    if (minPower || maxPower) {
        carFilter.power = {};
        if (minPower) carFilter.power.$gte = parseInt(minPower);
        if (maxPower) carFilter.power.$lte = parseInt(maxPower);
    }
    
    if (transmission) {
        const transmissionValues = transmission.split(',').map(t => t.trim());
        carFilter.transmission = new RegExp(transmissionValues.join('|'), 'i');
    }
    if (fuel) {
        const fuelValues = fuel.split(',').map(f => f.trim());
        carFilter.fueltype = new RegExp(fuelValues.join('|'), 'i');
    }
    
    // Add postal codes filter
    if (postalCodes) {
        const postalCodesArray = Array.isArray(postalCodes) 
            ? postalCodes 
            : postalCodes.split(',').map(pc => pc.trim());
        carFilter['location.postalCode'] = { $in: postalCodesArray };
    }
    
    return carFilter;
}

export function buildListingFilter(query) {
    const filter = { status: 'active' };
    const { minPrice, maxPrice, reserveStatus, isFeatured } = query;
    
    if (minPrice || maxPrice) {
        filter.current_high_bid = {};
        if (minPrice) filter.current_high_bid.$gte = parseFloat(minPrice);
        if (maxPrice) filter.current_high_bid.$lte = parseFloat(maxPrice);
    }
    
    if (reserveStatus === 'met') filter.reserve_met = true;
    if (reserveStatus === 'not_met') filter.reserve_met = false;

    if (isFeatured === 'true') filter.is_featured = true;
    
    return filter;
}

export function buildAggregationMatchConditions(query) {
    const matchConditions = { status: 'active' };
    const { minPrice, maxPrice, reserveStatus } = query;
    
    if (minPrice || maxPrice) {
        matchConditions.current_high_bid = {};
        if (minPrice) matchConditions.current_high_bid.$gte = parseFloat(minPrice);
        if (maxPrice) matchConditions.current_high_bid.$lte = parseFloat(maxPrice);
    }
    
    if (reserveStatus === 'met') matchConditions.reserve_met = true;
    if (reserveStatus === 'not_met') matchConditions.reserve_met = false;
    
    return matchConditions;
}

export function buildCarMatchConditions(query) {
    const carMatchConditions = {};
    const { make, model, minYear, maxYear, minKilometers, maxKilometers, minPower, maxPower, transmission, fuel, postalCodes } = query;
    
    if (make) carMatchConditions['car.make'] = new RegExp(make, 'i');
    if (model) carMatchConditions['car.model'] = new RegExp(model, 'i');
    
    if (minYear || maxYear) {
        carMatchConditions['car.modelyear'] = {};
        if (minYear) carMatchConditions['car.modelyear'].$gte = parseInt(minYear);
        if (maxYear) carMatchConditions['car.modelyear'].$lte = parseInt(maxYear);
    }
    
    if (minKilometers || maxKilometers) {
        carMatchConditions['car.kilometers'] = {};
        if (minKilometers) carMatchConditions['car.kilometers'].$gte = parseInt(minKilometers);
        if (maxKilometers) carMatchConditions['car.kilometers'].$lte = parseInt(maxKilometers);
    }
    
    if (minPower || maxPower) {
        carMatchConditions['car.power'] = {};
        if (minPower) carMatchConditions['car.power'].$gte = parseInt(minPower);
        if (maxPower) carMatchConditions['car.power'].$lte = parseInt(maxPower);
    }
    
    if (transmission) {
        const transmissionValues = transmission.split(',').map(t => t.trim());
        carMatchConditions['car.transmission'] = new RegExp(transmissionValues.join('|'), 'i');
    }
    if (fuel) {
        const fuelValues = fuel.split(',').map(f => f.trim());
        carMatchConditions['car.fueltype'] = new RegExp(fuelValues.join('|'), 'i');
    }
    
    // Add postal codes filter
    if (postalCodes) {
        const postalCodesArray = Array.isArray(postalCodes) 
            ? postalCodes 
            : postalCodes.split(',').map(pc => pc.trim());
        carMatchConditions['car.location.postalCode'] = { $in: postalCodesArray };
    }
    
    return carMatchConditions;
}

export function buildSearchAggregationPipeline(query) {
    const { q: searchQuery } = query;
    const pipeline = [];

    if (searchQuery) {
        // Add text search match stage for cars
        pipeline.push({
            $match: buildSearchFilter(searchQuery)
        });
        
        // Add text score for sorting
        pipeline.push({
            $addFields: {
                searchScore: { $meta: "textScore" }
            }
        });
    }

    return pipeline;
}

// Legacy enhanced aggregation pipeline (kept for backwards compatibility)
export function buildEnhancedSearchAggregationPipeline(query) {
    // This function is deprecated in favor of buildSequentialSearchPipelines
    // but kept for any existing code that might still reference it
    return buildSearchAggregationPipeline(query);
}