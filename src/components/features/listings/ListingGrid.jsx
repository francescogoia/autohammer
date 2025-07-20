import React, { useState } from 'react';
import { Container, Box, Typography, IconButton, CircularProgress, Alert } from '@mui/material';
import { Tune } from '@mui/icons-material';
import ListingCard from './ListingCard';
import FilterBar from './components/FilterBar';
import SortMenu from './components/SortMenu';
import { useListings } from './hooks/useListings';

const ListingGrid = ({ listingCards: initialListingCards = [], setSearchParams }) => {
    const [showFilters, setShowFilters] = useState(false);

    const {
        listings,
        loading,
        error,
        sort,
        filters
    } = useListings(initialListingCards, setSearchParams);

    const handleFilterToggle = () => setShowFilters(!showFilters);

    return (
        <Box sx={{ py: 4, mb: 6 }}>
            <Container maxWidth="xl" sx={{ bgcolor: 'grey.100', borderRadius: 2, py: 4 }}>
                <Typography variant="h4" component="h2" sx={{ fontWeight: 'bold', mb: 1 }}>
                    All auctions
                </Typography>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <IconButton
                        onClick={handleFilterToggle}
                        sx={{
                            borderRadius: 1,
                            '&:hover': { backgroundColor: 'action.hover' }
                        }}
                    >
                        <Tune />
                    </IconButton>
                    <SortMenu
                        sortOption={sort.option}
                        sortOptions={sort.options}
                        loading={loading}
                        onSortSelect={sort.handleSelect}
                    />
                </Box>

                <FilterBar
                    showFilters={showFilters}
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
                />

                {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {error}
                    </Alert>
                )}

                <Box sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 3,
                    justifyContent: 'flex-start',
                    position: 'relative',
                    minHeight: loading ? 200 : 'auto'
                }}>
                    {loading && (
                        <Box sx={{
                            position: 'absolute',
                            top: 0, left: 0, right: 0, bottom: 0,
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

                    {!loading && listings.length === 0 ? (
                        <Typography variant="body1" sx={{ textAlign: 'center', py: 4, width: '100%' }}>
                            No listings found.
                        </Typography>
                    ) : (
                        listings.map((listing) => (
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
                        ))
                    )}
                </Box>
            </Container>
        </Box>
    );
};

export default ListingGrid;