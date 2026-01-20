import { Container, Box, Typography } from '@mui/material';
import { useState, useEffect } from 'react';
import ListingCard from './ListingCard';

const ListingGridWithoutFilter = ({ listingCards: initialListingCards }) => {
    // Filter out ended auctions from initial cards
    const filterActiveListings = (listings) => {
        const now = new Date();
        return listings.filter(listing => new Date(listing.end_time) > now);
    };
    
    const [listingCards, setListingCards] = useState(() => 
        filterActiveListings(initialListingCards || [])
    );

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
                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 3,
                        justifyContent: 'flex-start'
                    }}
                >
                    {listingCards.length === 0 ? (
                        <Typography variant="body1" sx={{ textAlign: 'center', py: 4, width: '100%' }}>
                            No active auctions available.
                        </Typography>
                    ) : (
                        listingCards.map((listing) => (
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

export default ListingGridWithoutFilter;