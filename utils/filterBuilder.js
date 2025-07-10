// Utility functions for building MongoDB filters

export function buildCarFilter(query) {
    const carFilter = {};
    const { make, model, minYear, maxYear, minKilometers, maxKilometers } = query;
    
    if (make) carFilter.make = new RegExp(make, 'i');
    if (model) carFilter.model = new RegExp(model, 'i');
    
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