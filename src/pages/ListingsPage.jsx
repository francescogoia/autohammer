import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Container, Typography, Box, Alert, CircularProgress } from '@mui/material';
import ListingGridWithoutFilter from '../components/features/listings/ListingGridWithoutFilter';
import SearchBar from '../components/common/SearchBar';
import FilterBar from '../components/features/listings/components/FilterBar';
import { useFilters } from '../components/features/listings/hooks/useFilters';
import { useSorting } from '../components/features/listings/hooks/useSorting';

const ListingsPage = () => {
    const [searchParams] = useSearchParams();
    const searchQuery = searchParams.get('q');
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [initialLoadComplete, setInitialLoadComplete] = useState(false);
    const [filterLoading, setFilterLoading] = useState(false);
    const [filterError, setFilterError] = useState(null);

    // Filter out ended auctions from initial cards
    const filterActiveListings = (listingsArray) => {
        const now = new Date();
        return listingsArray.filter(listing => new Date(listing.end_time) > now);
    };

    // Handle listings update from filters
    const handleListingsUpdate = (newListings) => {
        // Filter out ended auctions from the new listings
        setListings(filterActiveListings(newListings));
        setFilterLoading(false);
        setFilterError(null);
    };

    // Create refs to hold current state for cross-hook communication
    const currentFiltersRef = useRef({});
    const currentSortRef = useRef('Ending soonest');

    // Functions to get current state
    const getCurrentFilters = () => currentFiltersRef.current;
    const getCurrentSort = () => currentSortRef.current;

    // Extract sorting logic to custom hook
    const sortingState = useSorting((sortedCards, sortOption) => {
        currentSortRef.current = sortOption; // Update ref when sort changes
        // Filter out ended auctions from sorted cards
        const activeCards = filterActiveListings(sortedCards);
        setListings(activeCards);
    }, getCurrentFilters);

    // Extract filter logic to custom hook
    const filterState = useFilters(handleListingsUpdate, setFilterLoading, setFilterError, getCurrentSort);

    // Update filter ref when filters change
    useEffect(() => {
        currentFiltersRef.current = filterState.filters;
    }, [filterState.filters]);

    // Fetch listings based on search query or show all listings
    const fetchListings = async (query = null) => {
        try {
            setLoading(true);
            setError(null);
            
            let url;
            if (query) {
                // Use search endpoint for search queries
                url = `http://localhost:5001/api/listings/search?q=${encodeURIComponent(query)}`;
            } else {
                // Use regular cards endpoint for all listings
                url = 'http://localhost:5001/api/listings/cards';
            }
            
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            setListings(data.cards || []);
            
        } catch (err) {
            console.error('Error fetching listings:', err);
            setError(err.message);
        } finally {
            setLoading(false);
            setInitialLoadComplete(true);
        }
    };

    // Initial load effect and search query change effect
    useEffect(() => {
        fetchListings(searchQuery);
    }, [searchQuery]);

    // Handle search from SearchBar component
    const handleSearch = (query) => {
        // The SearchBar component handles URL updates
        // We just need to trigger a new fetch with the updated query
        fetchListings(query);
    };

    if (loading && !initialLoadComplete) {
        return (
            <Container maxWidth="xl" sx={{ py: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
                <CircularProgress />
            </Container>
        );
    }

    if (error) {
        return (
            <Container maxWidth="xl" sx={{ py: 4 }}>
                <Alert severity="error" sx={{ mb: 3 }}>
                    Error loading listings: {error}
                </Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            {/* Search Bar */}
            <Box sx={{ 
                mb: 2, 
                py: 3, 
                bgcolor: 'background.secondary',
                borderRadius: 2,
                display: 'flex', 
                justifyContent: 'center',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            }}>
                <SearchBar 
                    onSearch={handleSearch}
                    placeholder="Search cars, models, makes..."
                    fullWidth={false}
                />
            </Box>

            {/* Filter Bar - Always Visible */}
            <Box sx={{ mb: 4 }}>
                <FilterBar
                    showFilters={true}
                    filters={filterState.filters}
                    priceRange={filterState.priceRange}
                    yearRange={filterState.yearRange}
                    kilometersRange={filterState.kilometersRange}
                    powerRange={filterState.powerRange}
                    makeValues={filterState.makeValues}
                    modelValues={filterState.modelValues}
                    showPriceRange={filterState.showPriceRange}
                    showYearRange={filterState.showYearRange}
                    showKilometersRange={filterState.showKilometersRange}
                    showPowerRange={filterState.showPowerRange}
                    showMakeFilter={filterState.showMakeFilter}
                    showModelFilter={filterState.showModelFilter}
                    priceRangeRef={filterState.priceRangeRef}
                    priceButtonRef={filterState.priceButtonRef}
                    yearRangeRef={filterState.yearRangeRef}
                    yearButtonRef={filterState.yearButtonRef}
                    kilometersRangeRef={filterState.kilometersRangeRef}
                    kilometersButtonRef={filterState.kilometersButtonRef}
                    powerRangeRef={filterState.powerRangeRef}
                    powerButtonRef={filterState.powerButtonRef}
                    makeFilterRef={filterState.makeFilterRef}
                    makeButtonRef={filterState.makeButtonRef}
                    modelFilterRef={filterState.modelFilterRef}
                    modelButtonRef={filterState.modelButtonRef}
                    handleFilterChange={filterState.handleFilterChange}
                    handlePriceRangeChange={filterState.handlePriceRangeChange}
                    handlePriceRangeConfirm={filterState.handlePriceRangeConfirm}
                    handlePriceDropdownClick={filterState.handlePriceDropdownClick}
                    handleYearRangeChange={filterState.handleYearRangeChange}
                    handleYearRangeConfirm={filterState.handleYearRangeConfirm}
                    handleYearDropdownClick={filterState.handleYearDropdownClick}
                    handleKilometersRangeChange={filterState.handleKilometersRangeChange}
                    handleKilometersRangeConfirm={filterState.handleKilometersRangeConfirm}
                    handleKilometersDropdownClick={filterState.handleKilometersDropdownClick}
                    handlePowerRangeChange={filterState.handlePowerRangeChange}
                    handlePowerRangeConfirm={filterState.handlePowerRangeConfirm}
                    handlePowerDropdownClick={filterState.handlePowerDropdownClick}
                    handleMakeValuesChange={filterState.handleMakeValuesChange}
                    handleMakeConfirm={filterState.handleMakeConfirm}
                    handleMakeDropdownClick={filterState.handleMakeDropdownClick}
                    handleModelValuesChange={filterState.handleModelValuesChange}
                    handleModelConfirm={filterState.handleModelConfirm}
                    handleModelDropdownClick={filterState.handleModelDropdownClick}
                    handleResetFilters={filterState.handleResetFilters}
                    handleResetPriceFilter={filterState.handleResetPriceFilter}
                    handleResetYearFilter={filterState.handleResetYearFilter}
                    handleResetKilometersFilter={filterState.handleResetKilometersFilter}
                    handleResetPowerFilter={filterState.handleResetPowerFilter}
                    setShowPriceRange={filterState.setShowPriceRange}
                    setShowYearRange={filterState.setShowYearRange}
                    setShowKilometersRange={filterState.setShowKilometersRange}
                    setShowPowerRange={filterState.setShowPowerRange}
                    setShowMakeFilter={filterState.setShowMakeFilter}
                    setShowModelFilter={filterState.setShowModelFilter}
                    sortOption={sortingState.sortOption}
                    sortOptions={sortingState.sortOptions}
                    sortLoading={sortingState.loading}
                    onSortSelect={sortingState.handleSortSelect}
                />
            </Box>

            {/* Filter Error */}
            {filterError && (
                <Box sx={{ mb: 2, p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
                    <Typography color="error" variant="body2">
                        Filter Error: {filterError}
                    </Typography>
                </Box>
            )}

            {/* Sorting Error */}
            {sortingState.error && (
                <Box sx={{ mb: 2, p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
                    <Typography color="error" variant="body2">
                        Error: {sortingState.error}
                    </Typography>
                </Box>
            )}

            {/* Search Results Header */}
            {searchQuery && (
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
                        Search Results
                    </Typography>
                    <Typography variant="h6" color="text.secondary">
                        Results for: "{searchQuery}"
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {listings.length} listing{listings.length !== 1 ? 's' : ''} found
                    </Typography>
                </Box>
            )}

            {/* All Listings Header */}
            {!searchQuery && (
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
                        All Auctions
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {listings.length} active listing{listings.length !== 1 ? 's' : ''}
                    </Typography>
                </Box>
            )}

            {/* No Results Message */}
            {listings.length === 0 && initialLoadComplete && (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                    <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                        {searchQuery ? 'No listings found for your search.' : 'No active listings available.'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {searchQuery ? 'Try adjusting your search terms or browse all listings.' : 'Check back later for new auctions.'}
                    </Typography>
                </Box>
            )}

            {/* Loading State */}
            {(loading || filterLoading || sortingState.loading) && initialLoadComplete && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress />
                </Box>
            )}

            {/* Listings Grid */}
            {listings.length > 0 && !loading && !filterLoading && !sortingState.loading && (
                <ListingGridWithoutFilter 
                    listingCards={listings}
                />
            )}
        </Container>
    );
};

export default ListingsPage;