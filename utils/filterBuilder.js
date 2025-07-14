// Utility functions for building MongoDB filters

export function buildSearchFilter(searchQuery) {
    if (!searchQuery || searchQuery.trim() === '') {
        return {};
    }

    return {
        $text: {
            $search: searchQuery.trim(),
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
    const escapedQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regexPattern = new RegExp(escapedQuery, 'i');
    
    // Search in high-value fields with partial matching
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
}

// Sequential search strategy to avoid MongoDB OR+TEXT limitation
export function buildSequentialSearchPipelines(searchQuery) {
    if (!searchQuery || searchQuery.trim() === '') {
        return { textPipeline: [], regexPipeline: [] };
    }

    const trimmedQuery = searchQuery.trim();
    const queryLength = trimmedQuery.length;
    
    // For very short queries, only use regex
    if (queryLength <= 2) {
        return {
            textPipeline: [],
            regexPipeline: [
                { $match: buildRegexSearchFilter(trimmedQuery) },
                { $addFields: { searchScore: 5 } }, // Base score for regex matches
                { $sort: { searchScore: -1 } }
            ]
        };
    }
    
    // For longer queries, prepare both pipelines for sequential execution
    const textPipeline = [
        { $match: buildSearchFilter(trimmedQuery) },
        { $addFields: { 
            searchScore: { $multiply: [{ $meta: "textScore" }, 10] },
            searchType: "text"
        }},
        { $sort: { searchScore: -1 } }
    ];
    
    const regexPipeline = [
        { $match: buildRegexSearchFilter(trimmedQuery) },
        { $addFields: { 
            searchScore: 3, // Simple fixed score for regex matches
            searchType: "regex"
        }},
        { $sort: { searchScore: -1 } }
    ];
    
    return { textPipeline, regexPipeline };
}


export function buildCarFilter(query) {
    const carFilter = {};
    const { make, model, minYear, maxYear, minKilometers, maxKilometers, q: searchQuery } = query;
    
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
    const { make, model, minYear, maxYear, minKilometers, maxKilometers } = query;
    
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