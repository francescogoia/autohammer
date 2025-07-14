import { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

export const useFilters = (onListingsUpdate, setFilterLoading, setFilterError, getCurrentSort) => {
    const [searchParams] = useSearchParams();
    const searchQuery = searchParams.get('q');
    // Main filter state
    const [filters, setFilters] = useState({
        price: '',
        year: '',
        kilometers: '',
        make: '',
        model: '',
        transmission: '',
        fuel: '',
        power: ''
    });

    // Range states
    const [priceRange, setPriceRange] = useState({ min: '', max: '' });
    const [yearRange, setYearRange] = useState({ min: '', max: '' });
    const [kilometersRange, setKilometersRange] = useState({ min: '', max: '' });
    const [powerRange, setPowerRange] = useState({ min: '', max: '' });

    // Multi-string states
    const [makeValues, setMakeValues] = useState([]);
    const [modelValues, setModelValues] = useState([]);

    // Visibility states
    const [showPriceRange, setShowPriceRange] = useState(false);
    const [showYearRange, setShowYearRange] = useState(false);
    const [showKilometersRange, setShowKilometersRange] = useState(false);
    const [showPowerRange, setShowPowerRange] = useState(false);
    const [showMakeFilter, setShowMakeFilter] = useState(false);
    const [showModelFilter, setShowModelFilter] = useState(false);

    // Refs for click-outside handling
    const priceRangeRef = useRef(null);
    const priceButtonRef = useRef(null);
    const yearRangeRef = useRef(null);
    const yearButtonRef = useRef(null);
    const kilometersRangeRef = useRef(null);
    const kilometersButtonRef = useRef(null);
    const powerRangeRef = useRef(null);
    const powerButtonRef = useRef(null);
    const makeFilterRef = useRef(null);
    const makeButtonRef = useRef(null);
    const modelFilterRef = useRef(null);
    const modelButtonRef = useRef(null);

    // Helper function to build API URL based on search query
    const buildApiUrl = (params) => {
        const endpoint = searchQuery ? '/search' : '/cards';
        const baseUrl = `http://localhost:5001/api/listings${endpoint}`;
        
        // Add search query if present
        if (searchQuery && endpoint === '/search') {
            params.append('q', searchQuery);
        }
        
        return `${baseUrl}${params.toString() ? `?${params.toString()}` : ''}`;
    };

    // Filter change handler
    const handleFilterChange = (filterName, value) => {
        setFilters(prev => ({
            ...prev,
            [filterName]: value
        }));
    };

    // Price range handlers
    const handlePriceRangeChange = (field, value) => {
        if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
            setPriceRange(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const handlePriceRangeConfirm = async () => {
        const min = parseFloat(priceRange.min) || 0;
        const max = parseFloat(priceRange.max) || Infinity;
        
        if (min > max && priceRange.max !== '') {
            return;
        }
        
        const rangeString = priceRange.min && priceRange.max 
            ? `${priceRange.min}-${priceRange.max}`
            : priceRange.min 
                ? `${priceRange.min}+`
                : priceRange.max 
                    ? `0-${priceRange.max}`
                    : '';
        
        handleFilterChange('price', rangeString);
        setShowPriceRange(false);
        
        // Make API call with price filter (and preserve year filter if active)
        if (onListingsUpdate) {
            if (setFilterLoading) setFilterLoading(true);
            if (setFilterError) setFilterError(null);
            
            try {
                const params = new URLSearchParams();
                
                // Add price parameters
                if (priceRange.min) {
                    params.append('minPrice', priceRange.min);
                }
                if (priceRange.max) {
                    params.append('maxPrice', priceRange.max);
                }
                
                // Preserve existing year filter if active
                if (filters.year) {
                    const yearFilter = filters.year;
                    if (yearFilter.includes('-')) {
                        const [minYear, maxYear] = yearFilter.split('-');
                        if (minYear) params.append('minYear', minYear);
                        if (maxYear) params.append('maxYear', maxYear);
                    } else if (yearFilter.includes('+')) {
                        const minYear = yearFilter.replace('+', '');
                        if (minYear) params.append('minYear', minYear);
                    } else if (yearFilter.startsWith('1900-')) {
                        const maxYear = yearFilter.replace('1900-', '');
                        if (maxYear) params.append('maxYear', maxYear);
                    }
                }
                
                // Add current sort option if available
                if (getCurrentSort) {
                    const currentSort = getCurrentSort();
                    if (currentSort) {
                        const sortMapping = {
                            'Ending soonest': 'ending_soonest',
                            'Newly listed': 'newly_listed',
                            'Price: Low to High': 'price_low_to_high',
                            'Price: High to Low': 'price_high_to_low',
                            'Kilometers: Low to High': 'kilometers_low_to_high',
                            'Kilometers: High to Low': 'kilometers_high_to_low'
                        };
                        const sortBy = sortMapping[currentSort] || 'ending_soonest';
                        params.append('sortBy', sortBy);
                    }
                }
                
                const url = buildApiUrl(params);
                const response = await fetch(url);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                onListingsUpdate(data.cards || []);
                
            } catch (error) {
                console.error('Price filter error:', error);
                if (setFilterError) setFilterError(error.message);
                if (setFilterLoading) setFilterLoading(false);
            }
        }
    };

    const handlePriceDropdownClick = () => {
        setShowPriceRange(!showPriceRange);
    };

    // Year range handlers
    const handleYearRangeChange = (field, value) => {
        // Allow empty string or any numeric input (validation happens on confirm)
        if (value === '' || (!isNaN(value) && !isNaN(parseFloat(value)))) {
            setYearRange(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const handleYearRangeConfirm = async () => {
        const currentYear = new Date().getFullYear();
        const min = parseInt(yearRange.min) || 1900;
        const max = parseInt(yearRange.max) || currentYear;
        
        // Validate year ranges
        if (yearRange.min && (parseInt(yearRange.min) < 1900 || parseInt(yearRange.min) > currentYear)) {
            if (setFilterError) setFilterError(`Year must be between 1900 and ${currentYear}`);
            return;
        }
        if (yearRange.max && (parseInt(yearRange.max) < 1900 || parseInt(yearRange.max) > currentYear)) {
            if (setFilterError) setFilterError(`Year must be between 1900 and ${currentYear}`);
            return;
        }
        if (min > max && yearRange.max !== '') {
            if (setFilterError) setFilterError('Minimum year cannot be greater than maximum year');
            return;
        }
        
        const rangeString = yearRange.min && yearRange.max 
            ? `${yearRange.min}-${yearRange.max}`
            : yearRange.min 
                ? `${yearRange.min}+`
                : yearRange.max 
                    ? `1900-${yearRange.max}`
                    : '';
        
        handleFilterChange('year', rangeString);
        setShowYearRange(false);
        
        // Make API call with year filter (and preserve price filter if active)
        if (onListingsUpdate) {
            if (setFilterLoading) setFilterLoading(true);
            if (setFilterError) setFilterError(null);
            
            try {
                const params = new URLSearchParams();
                
                // Add year parameters
                if (yearRange.min) {
                    params.append('minYear', yearRange.min);
                }
                if (yearRange.max) {
                    params.append('maxYear', yearRange.max);
                }
                
                // Preserve existing price filter if active
                if (filters.price) {
                    const priceFilter = filters.price;
                    if (priceFilter.includes('-')) {
                        const [minPrice, maxPrice] = priceFilter.split('-');
                        if (minPrice) params.append('minPrice', minPrice);
                        if (maxPrice) params.append('maxPrice', maxPrice);
                    } else if (priceFilter.includes('+')) {
                        const minPrice = priceFilter.replace('+', '');
                        if (minPrice) params.append('minPrice', minPrice);
                    } else if (priceFilter.startsWith('0-')) {
                        const maxPrice = priceFilter.replace('0-', '');
                        if (maxPrice) params.append('maxPrice', maxPrice);
                    }
                }
                
                // Add current sort option if available
                if (getCurrentSort) {
                    const currentSort = getCurrentSort();
                    if (currentSort) {
                        const sortMapping = {
                            'Ending soonest': 'ending_soonest',
                            'Newly listed': 'newly_listed',
                            'Price: Low to High': 'price_low_to_high',
                            'Price: High to Low': 'price_high_to_low',
                            'Kilometers: Low to High': 'kilometers_low_to_high',
                            'Kilometers: High to Low': 'kilometers_high_to_low'
                        };
                        const sortBy = sortMapping[currentSort] || 'ending_soonest';
                        params.append('sortBy', sortBy);
                    }
                }
                
                const url = buildApiUrl(params);
                const response = await fetch(url);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                onListingsUpdate(data.cards || []);
                
            } catch (error) {
                console.error('Year filter error:', error);
                if (setFilterError) setFilterError(error.message);
                if (setFilterLoading) setFilterLoading(false);
            }
        }
    };

    const handleYearDropdownClick = () => {
        setShowYearRange(!showYearRange);
    };

    // Kilometers range handlers
    const handleKilometersRangeChange = (field, value) => {
        if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
            setKilometersRange(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const handleKilometersRangeConfirm = () => {
        const min = parseFloat(kilometersRange.min) || 0;
        const max = parseFloat(kilometersRange.max) || Infinity;
        
        if (min > max && kilometersRange.max !== '') {
            return;
        }
        
        const rangeString = kilometersRange.min && kilometersRange.max 
            ? `${kilometersRange.min}-${kilometersRange.max}`
            : kilometersRange.min 
                ? `${kilometersRange.min}+`
                : kilometersRange.max 
                    ? `0-${kilometersRange.max}`
                    : '';
        
        handleFilterChange('kilometers', rangeString);
        setShowKilometersRange(false);
    };

    const handleKilometersDropdownClick = () => {
        setShowKilometersRange(!showKilometersRange);
    };

    // Power range handlers
    const handlePowerRangeChange = (field, value) => {
        if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
            setPowerRange(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const handlePowerRangeConfirm = () => {
        const min = parseFloat(powerRange.min) || 0;
        const max = parseFloat(powerRange.max) || Infinity;
        
        if (min > max && powerRange.max !== '') {
            return;
        }
        
        const rangeString = powerRange.min && powerRange.max 
            ? `${powerRange.min}-${powerRange.max}`
            : powerRange.min 
                ? `${powerRange.min}+`
                : powerRange.max 
                    ? `0-${powerRange.max}`
                    : '';
        
        handleFilterChange('power', rangeString);
        setShowPowerRange(false);
    };

    const handlePowerDropdownClick = () => {
        setShowPowerRange(!showPowerRange);
    };

    // Reset handlers for individual filters
    const handleResetPriceFilter = async () => {
        setPriceRange({ min: '', max: '' });
        const updatedFilters = { ...filters, price: '' };
        setFilters(updatedFilters);
        setShowPriceRange(false);
        
        // Apply updated filters (without price) to backend
        if (onListingsUpdate) {
            if (setFilterLoading) setFilterLoading(true);
            if (setFilterError) setFilterError(null);
            
            try {
                const params = new URLSearchParams();
                
                // Preserve existing year filter if active
                if (filters.year) {
                    const yearFilter = filters.year;
                    if (yearFilter.includes('-')) {
                        const [minYear, maxYear] = yearFilter.split('-');
                        if (minYear) params.append('minYear', minYear);
                        if (maxYear) params.append('maxYear', maxYear);
                    } else if (yearFilter.includes('+')) {
                        const minYear = yearFilter.replace('+', '');
                        if (minYear) params.append('minYear', minYear);
                    } else if (yearFilter.startsWith('1900-')) {
                        const maxYear = yearFilter.replace('1900-', '');
                        if (maxYear) params.append('maxYear', maxYear);
                    }
                }
                
                // Add current sort option if available
                if (getCurrentSort) {
                    const currentSort = getCurrentSort();
                    if (currentSort) {
                        const sortMapping = {
                            'Ending soonest': 'ending_soonest',
                            'Newly listed': 'newly_listed',
                            'Price: Low to High': 'price_low_to_high',
                            'Price: High to Low': 'price_high_to_low',
                            'Kilometers: Low to High': 'kilometers_low_to_high',
                            'Kilometers: High to Low': 'kilometers_high_to_low'
                        };
                        const sortBy = sortMapping[currentSort] || 'ending_soonest';
                        params.append('sortBy', sortBy);
                    }
                }
                
                const url = buildApiUrl(params);
                const response = await fetch(url);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                onListingsUpdate(data.cards || []);
                
            } catch (error) {
                console.error('Reset price filter error:', error);
                if (setFilterError) setFilterError(error.message);
                if (setFilterLoading) setFilterLoading(false);
            }
        }
    };

    const handleResetYearFilter = async () => {
        setYearRange({ min: '', max: '' });
        const updatedFilters = { ...filters, year: '' };
        setFilters(updatedFilters);
        setShowYearRange(false);
        
        // Apply updated filters (without year) to backend
        if (onListingsUpdate) {
            if (setFilterLoading) setFilterLoading(true);
            if (setFilterError) setFilterError(null);
            
            try {
                const params = new URLSearchParams();
                
                // Preserve existing price filter if active
                if (filters.price) {
                    const priceFilter = filters.price;
                    if (priceFilter.includes('-')) {
                        const [minPrice, maxPrice] = priceFilter.split('-');
                        if (minPrice) params.append('minPrice', minPrice);
                        if (maxPrice) params.append('maxPrice', maxPrice);
                    } else if (priceFilter.includes('+')) {
                        const minPrice = priceFilter.replace('+', '');
                        if (minPrice) params.append('minPrice', minPrice);
                    } else if (priceFilter.startsWith('0-')) {
                        const maxPrice = priceFilter.replace('0-', '');
                        if (maxPrice) params.append('maxPrice', maxPrice);
                    }
                }
                
                // Add current sort option if available
                if (getCurrentSort) {
                    const currentSort = getCurrentSort();
                    if (currentSort) {
                        const sortMapping = {
                            'Ending soonest': 'ending_soonest',
                            'Newly listed': 'newly_listed',
                            'Price: Low to High': 'price_low_to_high',
                            'Price: High to Low': 'price_high_to_low',
                            'Kilometers: Low to High': 'kilometers_low_to_high',
                            'Kilometers: High to Low': 'kilometers_high_to_low'
                        };
                        const sortBy = sortMapping[currentSort] || 'ending_soonest';
                        params.append('sortBy', sortBy);
                    }
                }
                
                const url = buildApiUrl(params);
                const response = await fetch(url);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                onListingsUpdate(data.cards || []);
                
            } catch (error) {
                console.error('Reset year filter error:', error);
                if (setFilterError) setFilterError(error.message);
                if (setFilterLoading) setFilterLoading(false);
            }
        }
    };

    const handleResetKilometersFilter = () => {
        setKilometersRange({ min: '', max: '' });
        setFilters(prev => ({ ...prev, kilometers: '' }));
        setShowKilometersRange(false);
    };

    const handleResetPowerFilter = () => {
        setPowerRange({ min: '', max: '' });
        setFilters(prev => ({ ...prev, power: '' }));
        setShowPowerRange(false);
    };

    // Make filter handlers
    const handleMakeValuesChange = (values) => {
        setMakeValues(values);
    };

    const handleMakeConfirm = (values) => {
        setMakeValues(values);
        const filterString = values.length > 0 ? values.join(',') : '';
        handleFilterChange('make', filterString);
        setShowMakeFilter(false);
    };

    const handleMakeDropdownClick = () => {
        setShowMakeFilter(!showMakeFilter);
    };

    // Model filter handlers
    const handleModelValuesChange = (values) => {
        setModelValues(values);
    };

    const handleModelConfirm = (values) => {
        setModelValues(values);
        const filterString = values.length > 0 ? values.join(',') : '';
        handleFilterChange('model', filterString);
        setShowModelFilter(false);
    };

    const handleModelDropdownClick = () => {
        setShowModelFilter(!showModelFilter);
    };

    // Reset all filters
    const handleResetFilters = async () => {
        setFilters({
            price: '',
            year: '',
            kilometers: '',
            make: '',
            model: '',
            transmission: '',
            fuel: '',
            power: ''
        });
        setPriceRange({ min: '', max: '' });
        setYearRange({ min: '', max: '' });
        setKilometersRange({ min: '', max: '' });
        setPowerRange({ min: '', max: '' });
        setMakeValues([]);
        setModelValues([]);
        setShowPriceRange(false);
        setShowYearRange(false);
        setShowKilometersRange(false);
        setShowPowerRange(false);
        setShowMakeFilter(false);
        setShowModelFilter(false);
        
        // Reset filters by calling API without filter parameters but preserve sorting
        if (onListingsUpdate) {
            if (setFilterLoading) setFilterLoading(true);
            if (setFilterError) setFilterError(null);
            
            try {
                const params = new URLSearchParams();
                
                // Add current sort option if available to preserve sorting
                if (getCurrentSort) {
                    const currentSort = getCurrentSort();
                    if (currentSort) {
                        const sortMapping = {
                            'Ending soonest': 'ending_soonest',
                            'Newly listed': 'newly_listed',
                            'Price: Low to High': 'price_low_to_high',
                            'Price: High to Low': 'price_high_to_low',
                            'Kilometers: Low to High': 'kilometers_low_to_high',
                            'Kilometers: High to Low': 'kilometers_high_to_low'
                        };
                        const sortBy = sortMapping[currentSort] || 'ending_soonest';
                        params.append('sortBy', sortBy);
                    }
                }
                
                const url = buildApiUrl(params);
                const response = await fetch(url);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                onListingsUpdate(data.cards || []);
                
            } catch (error) {
                console.error('Reset filters error:', error);
                if (setFilterError) setFilterError(error.message);
                if (setFilterLoading) setFilterLoading(false);
            }
        }
    };

    // Sync multi-string values with filter strings
    useEffect(() => {
        if (filters.make && !makeValues.length) {
            setMakeValues(filters.make.split(',').filter(v => v.trim()));
        }
        if (filters.model && !modelValues.length) {
            setModelValues(filters.model.split(',').filter(v => v.trim()));
        }
    }, [filters.make, filters.model, makeValues.length, modelValues.length]);

    return {
        // State
        filters,
        priceRange,
        yearRange,
        kilometersRange,
        powerRange,
        makeValues,
        modelValues,
        showPriceRange,
        showYearRange,
        showKilometersRange,
        showPowerRange,
        showMakeFilter,
        showModelFilter,
        
        // Refs
        priceRangeRef,
        priceButtonRef,
        yearRangeRef,
        yearButtonRef,
        kilometersRangeRef,
        kilometersButtonRef,
        powerRangeRef,
        powerButtonRef,
        makeFilterRef,
        makeButtonRef,
        modelFilterRef,
        modelButtonRef,
        
        // Handlers
        handleFilterChange,
        handlePriceRangeChange,
        handlePriceRangeConfirm,
        handlePriceDropdownClick,
        handleYearRangeChange,
        handleYearRangeConfirm,
        handleYearDropdownClick,
        handleKilometersRangeChange,
        handleKilometersRangeConfirm,
        handleKilometersDropdownClick,
        handlePowerRangeChange,
        handlePowerRangeConfirm,
        handlePowerDropdownClick,
        handleMakeValuesChange,
        handleMakeConfirm,
        handleMakeDropdownClick,
        handleModelValuesChange,
        handleModelConfirm,
        handleModelDropdownClick,
        handleResetFilters,
        
        // Individual reset handlers
        handleResetPriceFilter,
        handleResetYearFilter,
        handleResetKilometersFilter,
        handleResetPowerFilter,
        
        // Setters for direct control
        setShowPriceRange,
        setShowYearRange,
        setShowKilometersRange,
        setShowPowerRange,
        setShowMakeFilter,
        setShowModelFilter
    };
};