import React, { useState, useEffect } from 'react';
import { Box, InputBase, IconButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { useSearchParams } from 'react-router-dom';

const SearchBar = ({ onSearch, placeholder = "Search cars, models, makes...", fullWidth = false }) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

    // Update search query when URL params change
    useEffect(() => {
        setSearchQuery(searchParams.get('q') || '');
    }, [searchParams]);

    // Handle search form submission
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            // Update URL parameters
            const newParams = new URLSearchParams(searchParams);
            newParams.set('q', searchQuery.trim());
            setSearchParams(newParams);
            
            // Call callback if provided
            if (onSearch) {
                onSearch(searchQuery.trim());
            }
        } else {
            // If search query is empty, clear the search and show all listings
            const newParams = new URLSearchParams(searchParams);
            newParams.delete('q');
            setSearchParams(newParams);
            
            // Call callback if provided
            if (onSearch) {
                onSearch('');
            }
        }
    };

    // Handle search input change
    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };

    // Handle clear search
    const handleClearSearch = () => {
        setSearchQuery('');
        // Remove search query from URL
        const newParams = new URLSearchParams(searchParams);
        newParams.delete('q');
        setSearchParams(newParams);
        
        // Call callback if provided
        if (onSearch) {
            onSearch('');
        }
    };

    // Handle search icon click
    const handleSearchIconClick = () => {
        if (searchQuery.trim()) {
            const newParams = new URLSearchParams(searchParams);
            newParams.set('q', searchQuery.trim());
            setSearchParams(newParams);
            
            if (onSearch) {
                onSearch(searchQuery.trim());
            }
        } else {
            // If search query is empty, clear the search and show all listings
            const newParams = new URLSearchParams(searchParams);
            newParams.delete('q');
            setSearchParams(newParams);
            
            if (onSearch) {
                onSearch('');
            }
        }
    };

    return (
        <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{
                position: 'relative',
                borderRadius: 2,
                bgcolor: 'common.white',
                border: '2px solid',
                borderColor: 'grey.300',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                    borderColor: 'grey.400',
                    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
                },
                '&:focus-within': {
                    borderColor: 'primary.main',
                    bgcolor: 'common.white',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                },
                width: fullWidth ? '100%' : { xs: '100%', sm: 450, md: 550 },
                maxWidth: '700px',
                transition: 'all 0.2s ease-in-out',
            }}
        >
            {/* Search Icon */}
            <IconButton
                sx={{
                    position: 'absolute',
                    left: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 1,
                    color: 'grey.600',
                    '&:hover': {
                        color: 'primary.main',
                    },
                }}
                onClick={handleSearchIconClick}
                size="small"
            >
                <SearchIcon />
            </IconButton>

            {/* Search Input */}
            <InputBase
                placeholder={placeholder}
                inputProps={{ 'aria-label': 'search' }}
                value={searchQuery}
                onChange={handleSearchChange}
                sx={{
                    width: '100%',
                    '& .MuiInputBase-input': {
                        padding: '14px 48px 14px 48px', // Space for icons
                        fontSize: '1rem',
                        fontWeight: 400,
                        transition: 'all 0.2s ease',
                        '&::placeholder': {
                            color: 'grey.500',
                            opacity: 1,
                            fontWeight: 400,
                        },
                        '&:focus': {
                            outline: 'none',
                        },
                    },
                }}
            />

            {/* Clear Icon */}
            {searchQuery && (
                <IconButton
                    sx={{
                        position: 'absolute',
                        right: 8,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        zIndex: 1,
                        color: 'grey.500',
                        '&:hover': {
                            color: 'grey.700',
                            bgcolor: 'grey.100',
                        },
                    }}
                    onClick={handleClearSearch}
                    size="small"
                >
                    <ClearIcon fontSize="small" />
                </IconButton>
            )}
        </Box>
    );
};

export default SearchBar;