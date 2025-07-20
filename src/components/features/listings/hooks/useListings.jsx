import { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

// Constants
const SORT_MAPPING = {
    'Ending soonest': 'ending_soonest',
    'Newly listed': 'newly_listed',
    'Price: Low to High': 'price_low_to_high',
    'Price: High to Low': 'price_high_to_low',
    'Kilometers: Low to High': 'kilometers_low_to_high',
    'Kilometers: High to Low': 'kilometers_high_to_low',
    'Highest Vote Count': 'vote_count_desc'
};

const REVERSE_SORT_MAPPING = Object.fromEntries(
    Object.entries(SORT_MAPPING).map(([k, v]) => [v, k])
);

const FILTER_PARAMS = ['minPrice', 'maxPrice', 'minYear', 'maxYear', 'minKilometers', 'maxKilometers',
    'minPower', 'maxPower', 'transmission', 'fuel', 'postalCode', 'radius'];

const RANGE_FILTERS = {
    price: { min: 'minPrice', max: 'maxPrice', defaultMin: 0 },
    year: { min: 'minYear', max: 'maxYear', defaultMin: 1900 },
    kilometers: { min: 'minKilometers', max: 'maxKilometers', defaultMin: 0 },
    power: { min: 'minPower', max: 'maxPower', defaultMin: 0 },
};

export const useListings = (initialListings = [], setSearchParams) => {
    const [searchParams] = useSearchParams();
    const searchQuery = searchParams.get('q');

    // ===== CORE STATE =====
    const [listings, setListings] = useState(() => filterActiveListings(initialListings));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // ===== SORT STATE =====
    const [sortOption, setSortOption] = useState(() => {
        const urlSort = searchParams.get('sort');
        return urlSort ? REVERSE_SORT_MAPPING[urlSort] || 'Ending soonest' : 'Ending soonest';
    });

    const sortOptions = [
        'Ending soonest',
        'Newly listed',
        'Price: Low to High',
        'Price: High to Low',
        'Kilometers: Low to High',
        'Kilometers: High to Low',
        'Highest Vote Count'
    ];

    // ===== FILTER STATE =====
    const parseRangeFromURL = useCallback((filterName) => {
        const config = RANGE_FILTERS[filterName];
        const min = searchParams.get(config.min);
        const max = searchParams.get(config.max);

        if (min && max) return `${min}-${max}`;
        if (min) return `${min}+`;
        if (max) return `${config.defaultMin}-${max}`;
        return '';
    }, [searchParams]);

    const getInitialFiltersFromURL = useCallback(() => ({
        price: parseRangeFromURL('price'),
        year: parseRangeFromURL('year'),
        kilometers: parseRangeFromURL('kilometers'),
        power: parseRangeFromURL('power'),
        transmission: searchParams.get('transmission') || '',
        fuel: searchParams.get('fuel') || '',
        location: searchParams.get('postalCode') || ''
    }), [searchParams, parseRangeFromURL]);

    const getInitialRangeFromURL = useCallback((filterName) => {
        const config = RANGE_FILTERS[filterName];
        return {
            min: searchParams.get(config.min) || '',
            max: searchParams.get(config.max) || ''
        };
    }, [searchParams]);

    const [filters, setFilters] = useState(getInitialFiltersFromURL());
    const [ranges, setRanges] = useState({
        price: getInitialRangeFromURL('price'),
        year: getInitialRangeFromURL('year'),
        kilometers: getInitialRangeFromURL('kilometers'),
        power: getInitialRangeFromURL('power')
    });
    
    const [locationState, setLocationState] = useState({
        zipCode: searchParams.get('postalCode') || '',
        radius: searchParams.get('radius') || '10'
    });


    const [visibility, setVisibility] = useState({
        priceRange: false,
        yearRange: false,
        kilometersRange: false,
        powerRange: false,
        locationFilter: false
    });

    // Refs for click-outside handling
    const refs = {
        priceRange: useRef(null),
        priceButton: useRef(null),
        yearRange: useRef(null),
        yearButton: useRef(null),
        kilometersRange: useRef(null),
        kilometersButton: useRef(null),
        powerRange: useRef(null),
        powerButton: useRef(null),
        locationFilter: useRef(null),
        locationButton: useRef(null)
    };

    // ===== UTILITY FUNCTIONS =====
    function filterActiveListings(listingsArray) {
        const now = new Date();
        return listingsArray.filter(listing => new Date(listing.end_time) > now);
    }

    const buildAPIParams = useCallback((overrides = {}) => {
        const params = new URLSearchParams();
        const allFilters = { ...filters, ...overrides.filters };
        const currentSort = overrides.sort || sortOption;

        // Add range filters
        Object.entries(RANGE_FILTERS).forEach(([filterName, config]) => {
            const filterValue = allFilters[filterName];
            if (!filterValue) return;

            if (filterValue.includes('-')) {
                const [min, max] = filterValue.split('-');
                if (min && min !== config.defaultMin.toString()) params.append(config.min, min);
                if (max) params.append(config.max, max);
            } else if (filterValue.includes('+')) {
                const min = filterValue.replace('+', '');
                if (min) params.append(config.min, min);
            } else if (filterValue.startsWith(`${config.defaultMin}-`)) {
                const max = filterValue.replace(`${config.defaultMin}-`, '');
                if (max) params.append(config.max, max);
            }
        });

        // Add other filters
        ['transmission', 'fuel'].forEach(filterName => {
            if (allFilters[filterName]) params.append(filterName, allFilters[filterName]);
        });
        
        // Add location filters - use locationState for radius
        if (allFilters.location) params.append('postalCode', allFilters.location);
        if (locationState.radius) params.append('radius', locationState.radius);

        // Add search query
        if (searchQuery) params.append('q', searchQuery);

        // Add sort option
        const sortBy = SORT_MAPPING[currentSort] || 'ending_soonest';
        params.append('sortBy', sortBy);

        return params;
    }, [filters, locationState, sortOption, searchQuery]);

    const buildApiUrl = useCallback((params) => {
        const endpoint = searchQuery ? '/search' : '/cards';
        const baseUrl = `http://localhost:5001/api/listings${endpoint}`;
        return `${baseUrl}${params.toString() ? `?${params.toString()}` : ''}`;
    }, [searchQuery]);

    const updateURLParams = useCallback((updates = {}) => {
        if (!setSearchParams) return;

        const newParams = new URLSearchParams(searchParams);

        if (updates.filters) {
            FILTER_PARAMS.forEach(param => newParams.delete(param));
            const params = buildAPIParams({ filters: updates.filters });
            ['q', 'sortBy'].forEach(param => params.delete(param));
            params.forEach((value, key) => newParams.set(key, value));
        }

        if (updates.sort) {
            const sortBy = SORT_MAPPING[updates.sort] || 'ending_soonest';
            if (sortBy !== 'ending_soonest') {
                newParams.set('sort', sortBy);
            } else {
                newParams.delete('sort');
            }
        }

        setSearchParams(newParams);
    }, [searchParams, setSearchParams, buildAPIParams]);

    // ===== API CALLS =====
    const fetchListings = useCallback(async (overrides = {}) => {
        setLoading(true);
        setError(null);

        try {
            const params = buildAPIParams(overrides);
            const url = buildApiUrl(params);

            const token = localStorage.getItem('token');
            const headers = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const response = await fetch(url, { headers });

            if (!response.ok) {
                if (response.status === 400) {
                    const errorData = await response.json().catch(() => ({ message: 'Invalid postal code' }));
                    throw new Error(errorData.message || 'Invalid postal code. Please check and try again.');
                }
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            const activeListings = filterActiveListings(data.cards || []);
            setListings(activeListings);

            return activeListings;
        } catch (err) {
            console.error('API call error:', err);
            if (err.message.includes('postal code') || err.message.includes('Invalid')) {
                setError('Invalid postal code. Please enter a valid postal code and try again.');
            } else {
                setError(err.message);
            }
            throw err;
        } finally {
            setLoading(false);
        }
    }, [buildAPIParams, buildApiUrl]);

    // ===== HANDLERS =====
    const handleFilterChange = useCallback((filterName, value) => {
        const newFilters = { ...filters, [filterName]: value };
        setFilters(newFilters);

        if (filterName === 'transmission' || filterName === 'fuel') {
            updateURLParams({ filters: newFilters });
            fetchListings({ filters: newFilters });
        }
    }, [filters, updateURLParams, fetchListings]);

const createRangeHandlers = useCallback((filterName) => {
        const config = RANGE_FILTERS[filterName];

        return {
            handleChange: (field, value) => {
                if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
                    setRanges(prev => ({
                        ...prev,
                        [filterName]: { ...prev[filterName], [field]: value }
                    }));
                }
            },

            handleConfirm: async () => {
                const range = ranges[filterName];
                const min = parseFloat(range.min) || config.defaultMin;
                const max = parseFloat(range.max) || Infinity;

                // Validation
                if (filterName === 'year') {
                    const currentYear = new Date().getFullYear();
                    if (range.min && (parseInt(range.min) < 1900 || parseInt(range.min) > currentYear)) {
                        setError(`Year must be between 1900 and ${currentYear}`);
                        return;
                    }
                    if (range.max && (parseInt(range.max) < 1900 || parseInt(range.max) > currentYear)) {
                        setError(`Year must be between 1900 and ${currentYear}`);
                        return;
                    }
                }

                if (min > max && range.max !== '') {
                    setError('Minimum cannot be greater than maximum');
                    return;
                }

                const rangeString = range.min && range.max
                    ? `${range.min}-${range.max}`
                    : range.min
                        ? `${range.min}+`
                        : range.max
                            ? `${config.defaultMin}-${range.max}`
                            : '';

                const newFilters = { ...filters, [filterName]: rangeString };
                setFilters(newFilters);
                setVisibility(prev => ({ ...prev, [`${filterName}Range`]: false }));

                updateURLParams({ filters: newFilters });
                await fetchListings({ filters: newFilters });
            },

            handleDropdownClick: () => {
                setVisibility(prev => ({ ...prev, [`${filterName}Range`]: !prev[`${filterName}Range`] }));
            },

            handleReset: async () => {
                setRanges(prev => ({ ...prev, [filterName]: { min: '', max: '' } }));
                const newFilters = { ...filters, [filterName]: '' };
                setFilters(newFilters);
                setVisibility(prev => ({ ...prev, [`${filterName}Range`]: false }));

                updateURLParams({ filters: newFilters });
                await fetchListings({ filters: newFilters });
            }
        };
    }, [ranges, filters, updateURLParams, fetchListings]);

    const rangeHandlers = {
        price: createRangeHandlers('price'),
        year: createRangeHandlers('year'),
        kilometers: createRangeHandlers('kilometers'),
        power: createRangeHandlers('power')
    };
    
    const handleLocationChange = useCallback((value) => {
        setLocationState(prev => ({ ...prev, zipCode: value }));
    }, []);
    
    const handleRadiusChange = useCallback((value) => {
        setLocationState(prev => ({ ...prev, radius: value.toString() }));
    }, []);
    
    const handleLocationDropdownClick = useCallback(() => {
        console.log("Toggling location filter visibility");
        setVisibility(prev => ({ ...prev, locationFilter: !prev.locationFilter }));
    }, []);
    
    const handleLocationConfirm = useCallback(async () => {
        const newFilters = { 
            ...filters, 
            location: locationState.zipCode
        };
        setFilters(newFilters);
        setVisibility(prev => ({ ...prev, locationFilter: false }));
        
        updateURLParams({ filters: newFilters });
        await fetchListings({ filters: newFilters });
    }, [filters, locationState, updateURLParams, fetchListings]);
    
    const handleLocationReset = useCallback(async () => {
        setLocationState({ zipCode: '', radius: '10' });
        const newFilters = { ...filters, location: '' };
        setFilters(newFilters);
        setVisibility(prev => ({ ...prev, locationFilter: false }));
        
        updateURLParams({ filters: newFilters });
        await fetchListings({ filters: newFilters });
    }, [filters, updateURLParams, fetchListings]);

    const locationHandlers = {
        handleLocationChange,
        handleRadiusChange,
        handleDropdownClick: handleLocationDropdownClick,
        handleConfirm: handleLocationConfirm,
        handleReset: handleLocationReset
    };
    
    console.log("useListings - locationHandlers created:", locationHandlers);

    const handleResetFilters = useCallback(async () => {
        const emptyFilters = Object.keys(filters).reduce((acc, key) => ({ ...acc, [key]: '' }), {});
        setFilters(emptyFilters);
        setRanges({
            price: { min: '', max: '' },
            year: { min: '', max: '' },
            kilometers: { min: '', max: '' },
            power: { min: '', max: '' }
        });
        setLocationState({ zipCode: '', radius: '10' });
        setVisibility({
            priceRange: false,
            yearRange: false,
            kilometersRange: false,
            powerRange: false,
            locationFilter: false
        });

        if (setSearchParams) {
            const newParams = new URLSearchParams(searchParams);
            FILTER_PARAMS.forEach(param => newParams.delete(param));
            // Keep the sort parameter if it's not the default
            if (sortOption === 'Ending soonest') {
                newParams.delete('sort');
            }
            setSearchParams(newParams);
        }

        await fetchListings({ filters: emptyFilters });
    }, [filters, searchParams, setSearchParams, fetchListings, sortOption]);

    const handleSortSelect = useCallback(async (option) => {
        setSortOption(option);

        // Update URL immediately and directly
        if (setSearchParams) {
            const newParams = new URLSearchParams(searchParams);
            const sortBy = SORT_MAPPING[option] || 'ending_soonest';

            if (sortBy !== 'ending_soonest') {
                newParams.set('sort', sortBy);
            } else {
                newParams.delete('sort');
            }

            setSearchParams(newParams);
        }

        await fetchListings({ sort: option });
    }, [setSearchParams, searchParams, fetchListings]);

    // ===== EFFECTS =====
    useEffect(() => {
        const urlSort = searchParams.get('sort');
        const urlSortOption = urlSort ? REVERSE_SORT_MAPPING[urlSort] || 'Ending soonest' : 'Ending soonest';
        
        // Update sort option if needed
        if (urlSortOption !== sortOption) {
            setSortOption(urlSortOption);
        }
        
        // Always fetch when searchParams change (handles initial load, search changes, filter changes)
        fetchListings();
    }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        const checkForEndedAuctions = () => {
            setListings(current => filterActiveListings(current));
        };
        const interval = setInterval(checkForEndedAuctions, 60000);
        return () => clearInterval(interval);
    }, []);

    // ===== RETURN CLEAN API =====
    return {
        // Core data
        listings,
        loading,
        error,

        // Sort
        sort: {
            option: sortOption,
            options: sortOptions,
            handleSelect: handleSortSelect
        },

        // Filters
        filters: {
            values: filters,
            ranges,
            visibility,
            refs,
            handleChange: handleFilterChange,
            handleReset: handleResetFilters,
            rangeHandlers,
            locationHandlers,
            locationState,
            setVisibility
        },

        // Utils
        setError
    };
};