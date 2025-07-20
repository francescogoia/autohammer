import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Container, Typography, Box, Alert, CircularProgress } from '@mui/material';
import ListingGridWithoutFilter from '../components/features/listings/ListingGridWithoutFilter';
import SearchBar from '../components/common/SearchBar';
import FilterBar from '../components/features/listings/components/FilterBar';
import { useListings } from '../components/features/listings/hooks/useListings';

const ListingsPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const searchQuery = searchParams.get('q');

    const {
        listings,
        loading,
        error,
        sort,
        filters
    } = useListings([], setSearchParams);

    const handleSearch = (query) => {
        const newParams = new URLSearchParams(searchParams);
        if (query) {
            newParams.set('q', query);
        } else {
            newParams.delete('q');
        }
        setSearchParams(newParams);
    };

    if (loading && listings.length === 0) {
        return (
            <Container maxWidth="xl" sx={{ py: 4, display: 'flex', justifyContent: 'center', minHeight: '50vh' }}>
                <CircularProgress />
            </Container>
        );
    }

    if (error && listings.length === 0) {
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

            {/* Filter Bar */}
            <Box sx={{ mb: 4 }}>
                <FilterBar
                    showFilters={true}
                    filters={filters.values}
                    ranges={filters.ranges}
                    visibility={filters.visibility}
                    refs={filters.refs}
                    onFilterChange={filters.handleChange}
                    onResetFilters={filters.handleReset}
                    rangeHandlers={filters.rangeHandlers}
                    locationHandlers={filters.locationHandlers}
                    locationState={filters.locationState}
                    setVisibility={filters.setVisibility}
                    filterErrors={filters.errors}
                    onClearFilterErrors={filters.clearErrors}
                    sortOption={sort.option}
                    sortOptions={sort.options}
                    sortLoading={loading}
                    onSortSelect={sort.handleSelect}
                />
            </Box>

            {/* Error Display */}
            {error && (
                <Box sx={{ mb: 2, p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
                    <Typography color="error" variant="body2">
                        Error: {error}
                    </Typography>
                </Box>
            )}

            {/* Headers */}
            {searchQuery ? (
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
            ) : (
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
                        All Auctions
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {listings.length} active listing{listings.length !== 1 ? 's' : ''}
                    </Typography>
                </Box>
            )}

            {/* No Results */}
            {listings.length === 0 && !loading && (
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
            {loading && listings.length > 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress />
                </Box>
            )}

            {/* Listings Grid */}
            {listings.length > 0 && (
                <ListingGridWithoutFilter listingCards={listings} />
            )}
        </Container>
    );
};

export default ListingsPage;