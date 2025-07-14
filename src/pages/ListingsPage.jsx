import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Container, Typography, Box, Alert, CircularProgress } from '@mui/material';
import ListingGrid from '../components/features/listings/ListingGrid';

const ListingsPage = () => {
    const [searchParams] = useSearchParams();
    const searchQuery = searchParams.get('q');
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [initialLoadComplete, setInitialLoadComplete] = useState(false);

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

    // Initial load effect
    useEffect(() => {
        fetchListings(searchQuery);
    }, [searchQuery]);

    // Handle sorting changes from ListingGrid
    const handleSortChange = (sortedListings) => {
        setListings(sortedListings);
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

            {/* Listings Grid */}
            {listings.length > 0 && (
                <ListingGrid 
                    listingCards={listings}
                    onSortChange={handleSortChange}
                />
            )}
        </Container>
    );
};

export default ListingsPage;