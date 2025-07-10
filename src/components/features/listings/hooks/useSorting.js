import { useState } from 'react';

export const useSorting = (onSortChange) => {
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

            const sortBy = mapSortOptionToBackend(sortOption);
            const response = await fetch(`http://localhost:5001/api/listings/cards?sortBy=${sortBy}`, {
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