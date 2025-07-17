import { Container, Box, Typography, IconButton, CircularProgress } from '@mui/material';
import { Tune } from '@mui/icons-material';
import { useState, useEffect, useRef } from 'react';
import ListingCard from './ListingCard';
import FilterBar from './components/FilterBar';
import SortMenu from './components/SortMenu';
import { useFilters } from './hooks/useFilters';
import { useSorting } from './hooks/useSorting';

const ListingGrid = ({ listingCards: initialListingCards, onSortChange }) => {
    // Filter out ended auctions from initial cards
    const filterActiveListings = (listings) => {
        const now = new Date();
        return listings.filter(listing => new Date(listing.end_time) > now);
    };
    
    const [listingCards, setListingCards] = useState(() => 
        filterActiveListings(initialListingCards || [])
    );
    const [showFilters, setShowFilters] = useState(false);
    const [filterLoading, setFilterLoading] = useState(false);
    const [filterError, setFilterError] = useState(null);

    // Handle listings update from filters
    const handleListingsUpdate = (newListings) => {
        // Filter out ended auctions from the new listings
        setListingCards(filterActiveListings(newListings));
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
        setListingCards(activeCards);
        if (onSortChange) {
            onSortChange(activeCards, sortOption);
        }
    }, getCurrentFilters);

    // Extract filter logic to custom hook
    const filterState = useFilters(handleListingsUpdate, setFilterLoading, setFilterError, getCurrentSort);

    // Update filter ref when filters change
    useEffect(() => {
        currentFiltersRef.current = filterState.filters;
    }, [filterState.filters]);

    const handleFilterToggle = () => {
        setShowFilters(!showFilters);
    };

    useEffect(() => {
        setListingCards(filterActiveListings(initialListingCards || []));
    }, [initialListingCards]);

    // Set up interval to check and remove ended auctions
    useEffect(() => {
        const checkForEndedAuctions = () => {
            setListingCards(current => filterActiveListings(current));
        };

        // Check every minute for ended auctions
        const interval = setInterval(checkForEndedAuctions, 60000);

        return () => clearInterval(interval);
    }, []);

    return (
        <Box sx={{
            py: 4,
            mb: 6
        }}>
            <Container maxWidth="xl" sx={{
                bgcolor: 'grey.100',
                borderRadius: 2,
                py: 4
            }}>
                <Typography variant="h4" component="h2" sx={{ fontWeight: 'bold', mb: 1 }}>
                    All auctions
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <IconButton 
                        onClick={handleFilterToggle}
                        sx={{
                            borderRadius: 1,
                            '&:hover': {
                                backgroundColor: 'action.hover'
                            }
                        }}
                    >
                        <Tune />
                    </IconButton>
                    <SortMenu
                        sortOption={sortingState.sortOption}
                        sortOptions={sortingState.sortOptions}
                        loading={sortingState.loading}
                        onSortSelect={sortingState.handleSortSelect}
                    />
                </Box>
                
                <FilterBar
                    showFilters={showFilters}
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
                />
                
                {sortingState.error && (
                    <Box sx={{ mb: 2, p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
                        <Typography color="error" variant="body2">
                            Error: {sortingState.error}
                        </Typography>
                    </Box>
                )}
                
                {filterError && (
                    <Box sx={{ mb: 2, p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
                        <Typography color="error" variant="body2">
                            Filter Error: {filterError}
                        </Typography>
                    </Box>
                )}
                
                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 3,
                        justifyContent: 'flex-start',
                        position: 'relative',
                        minHeight: (sortingState.loading || filterLoading) ? 200 : 'auto'
                    }}
                >
                    {(sortingState.loading || filterLoading) && (
                        <Box sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: 'rgba(255, 255, 255, 0.8)',
                            backdropFilter: 'blur(2px)',
                            zIndex: 1,
                            animation: 'fadeIn 0.2s ease-in-out',
                            '@keyframes fadeIn': {
                                from: { opacity: 0 },
                                to: { opacity: 1 }
                            }
                        }}>
                            <CircularProgress />
                        </Box>
                    )}
                    {listingCards.map((listing) => (
                        <Box
                            key={listing._id}
                            sx={{
                                flexGrow: 0,
                                flexShrink: 0,
                                flexBasis: {
                                    xs: '100%',
                                    sm: 'calc(50% - 12px)',
                                    md: 'calc(33.333% - 16px)',
                                    lg: 'calc(25% - 18px)'
                                },
                                maxWidth: {
                                    xs: '100%',
                                    sm: 'calc(50% - 12px)',
                                    md: 'calc(33.333% - 16px)',
                                    lg: 'calc(25% - 18px)'
                                },
                                minWidth: 280,
                            }}
                        >
                            <ListingCard listing={listing} />
                        </Box>
                    ))}
                </Box>
            </Container>
        </Box>
    );
};

export default ListingGrid;