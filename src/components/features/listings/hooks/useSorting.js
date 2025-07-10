import { useState } from 'react';

export const useSorting = (onSortChange, getCurrentFilters) => {
    const [sortOption, setSortOption] = useState('Ending soonest');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const sortOptions = [
        'Ending soonest',
        'Newly listed',
        'Price: Low to High',
        'Price: High to Low',
        'Kilometers: Low to High',
        'Kilometers: High to Low'
    ];

    const mapSortOptionToBackend = (option) => {
        const mapping = {
            'Ending soonest': 'ending_soonest',
            'Newly listed': 'newly_listed',
            'Price: Low to High': 'price_low_to_high',
            'Price: High to Low': 'price_high_to_low',
            'Kilometers: Low to High': 'kilometers_low_to_high',
            'Kilometers: High to Low': 'kilometers_high_to_low'
        };
        return mapping[option] || 'ending_soonest';
    };

    const fetchSortedData = async (sortOption) => {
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
    };

    const handleSortSelect = async (option) => {
        setSortOption(option);
        await fetchSortedData(option);
    };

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