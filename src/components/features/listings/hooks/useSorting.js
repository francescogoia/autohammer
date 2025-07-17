import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export const useSorting = (onSortChange, getCurrentFilters) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    
    // Map backend values back to frontend display names
    const mapBackendToFrontend = useCallback((backendValue) => {
        const mapping = {
            'ending_soonest': 'Ending soonest',
            'newly_listed': 'Newly listed',
            'price_low_to_high': 'Price: Low to High',
            'price_high_to_low': 'Price: High to Low',
            'kilometers_low_to_high': 'Kilometers: Low to High',
            'kilometers_high_to_low': 'Kilometers: High to Low',
            'vote_count_desc': 'Highest Vote Count'
        };
        return mapping[backendValue] || 'Ending soonest';
    }, []);
    
    // Get current sort option from URL or default
    const getCurrentSortOption = useCallback(() => {
        const urlSort = searchParams.get('sort');
        return urlSort ? mapBackendToFrontend(urlSort) : 'Ending soonest';
    }, [searchParams, mapBackendToFrontend]);
    
    const [sortOption, setSortOption] = useState(getCurrentSortOption());

    const sortOptions = [
        'Ending soonest',
        'Newly listed',
        'Price: Low to High',
        'Price: High to Low',
        'Kilometers: Low to High',
        'Kilometers: High to Low',
        'Highest Vote Count'
    ];

    const mapSortOptionToBackend = useCallback((option) => {
        const mapping = {
            'Ending soonest': 'ending_soonest',
            'Newly listed': 'newly_listed',
            'Price: Low to High': 'price_low_to_high',
            'Price: High to Low': 'price_high_to_low',
            'Kilometers: Low to High': 'kilometers_low_to_high',
            'Kilometers: High to Low': 'kilometers_high_to_low',
            'Highest Vote Count': 'vote_count_desc'
        };
        return mapping[option] || 'ending_soonest';
    }, []);

    const fetchSortedData = useCallback(async (sortOption) => {
        try {
            setLoading(true);
            setError(null);
            
            const token = localStorage.getItem('token');
            const headers = {'Content-Type': 'application/json'};
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            // Build URL with both sorting and filtering parameters
            const params = new URLSearchParams();
            
            // Add sorting parameter
            const sortBy = mapSortOptionToBackend(sortOption);
            params.append('sortBy', sortBy);
            
            // Add active filters if they exist
            if (getCurrentFilters) {
                const currentFilters = getCurrentFilters();
                
                // Transform price filter
                if (currentFilters.price) {
                    const priceFilter = currentFilters.price;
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
                
                // Transform year filter
                if (currentFilters.year) {
                    const yearFilter = currentFilters.year;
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
            }
            
            const url = `http://localhost:5001/api/listings/cards?${params.toString()}`;
            const response = await fetch(url, {
                headers: headers
            });

            if (!response.ok) {
                throw new Error('Failed to fetch sorted listings');
            }

            const data = await response.json();
            
            if (onSortChange) {
                onSortChange(data.cards, sortOption);
            }

            return data.cards;
        } catch (err) {
            setError(err.message);
            console.error('Error fetching sorted data:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [getCurrentFilters, mapSortOptionToBackend, onSortChange]);

    const handleSortSelect = async (option) => {
        try {
            // Set loading immediately for instant feedback
            setLoading(true);
            setError(null);
            
            setSortOption(option);
            
            // Update URL with new sort parameter
            const newParams = new URLSearchParams(searchParams);
            const backendValue = mapSortOptionToBackend(option);
            newParams.set('sort', backendValue);
            setSearchParams(newParams);
            
            await fetchSortedData(option);
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };
    
    // Effect to handle URL changes (browser navigation)
    useEffect(() => {
        const urlSortOption = getCurrentSortOption();
        if (urlSortOption !== sortOption) {
            setLoading(true);
            setError(null);
            setSortOption(urlSortOption);
            fetchSortedData(urlSortOption);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams, fetchSortedData, getCurrentSortOption]);

    return {
        sortOption,
        sortOptions,
        loading,
        error,
        handleSortSelect,
        fetchSortedData,
        setSortOption,
        setLoading,
        setError
    };
};