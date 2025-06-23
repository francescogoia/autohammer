import {Grid, Container, CircularProgress, Box, Typography, IconButton} from '@mui/material';
import {ArrowBackIos, ArrowForwardIos} from '@mui/icons-material';
import ListingCard from './ListingCard.jsx';
import HighlightCard from './HighlightCard.jsx';
import {useEffect, useState, useRef} from "react";

function ListingGrid() {
    const [listingCards, setListingCards] = useState([]);
    const [featuredCards, setFeaturedCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const scrollRef = useRef(null);

    const fetchListingCards = async () => {
        try {
            setLoading(true)

            const token = localStorage.getItem('token');
            const headers = {'Content-Type': 'application/json'};
            if (token) {headers['Authorization'] = `Bearer ${token}`;}

            const response = await fetch('http://localhost:5001/api/listings/cards', {
                headers: headers
            });

            if (!response.ok) {
                throw new Error('Failed to fetch listing cards');
            }
            const data = await response.json();
            console.log("Fetched data:", data);
            console.log("Extracted cards:", data.cards);
            setListingCards(data.cards);
            
            // Fetch featured cards from separate endpoint
            const featuredResponse = await fetch('http://localhost:5001/api/listings/featured', {
                headers: headers
            });
            
            if (featuredResponse.ok) {
                const featuredData = await featuredResponse.json();
                setFeaturedCards(featuredData.cards || featuredData);
            }
            console.log("Featured cards:", featuredCards);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchListingCards()
    }, []);

    const scrollLeft = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollBy({ left: -400, behavior: 'smooth' });
        }
    };

    const scrollRight = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollBy({ left: 400, behavior: 'smooth' });
        }
    };

    if (loading) {
        return (
            <CircularProgress
                sx={{position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)'}}
            />
        )
    }
    else if (error) {
        return (
            <Container maxWidth="xl" sx={{py: 4}}>
                <h2>Error: {error}</h2>
            </Container>
        );
    }
    else if (listingCards.length === 0) {
        return (
            <Container maxWidth="xl" sx={{py: 4}}>
                <h2>No listings available at this time.</h2>
            </Container>
        );
    }
    else if (listingCards.length > 0 ) {
    return (
        <>
            {/* Featured Cards Section - Full Width */}
            {featuredCards.length > 0 && (
                <Box sx={{ width: '100%', mb: 6, bgcolor: 'background.default' }}>
                    <Container maxWidth="xl" sx={{ py: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                            <Typography variant="h4" component="h2" sx={{ fontWeight: 'bold' }}>
                                Featured Auctions
                            </Typography>
                            <Box>
                                <IconButton onClick={scrollLeft} sx={{ mr: 1 }}>
                                    <ArrowBackIos />
                                </IconButton>
                                <IconButton onClick={scrollRight}>
                                    <ArrowForwardIos />
                                </IconButton>
                            </Box>
                        </Box>
                    </Container>
                    
                    <Box
                        ref={scrollRef}
                        sx={{
                            display: 'flex',
                            gap: 3,
                            overflowX: 'auto',
                            scrollBehavior: 'smooth',
                            pb: 2,
                            px: 3,
                            '&::-webkit-scrollbar': {
                                height: 8,
                            },
                            '&::-webkit-scrollbar-track': {
                                backgroundColor: 'rgba(0,0,0,0.1)',
                                borderRadius: 4,
                            },
                            '&::-webkit-scrollbar-thumb': {
                                backgroundColor: 'rgba(0,0,0,0.3)',
                                borderRadius: 4,
                                '&:hover': {
                                    backgroundColor: 'rgba(0,0,0,0.5)',
                                },
                            },
                        }}
                    >
                        {featuredCards.map((listing) => (
                            <Box key={`featured-${listing._id}`} sx={{ minWidth: '90vw', maxWidth: '90vw' }}>
                                <HighlightCard listing={listing} />
                            </Box>
                        ))}
                    </Box>
                </Box>
            )}

            {/* Regular Listings Grid */}
            <Container maxWidth="xl" sx={{py: 4}}>
                <Typography variant="h4" component="h2" sx={{ fontWeight: 'bold', mb: 3 }}>
                    All Auctions
                </Typography>
                <Grid
                    container
                    rowSpacing={3}
                    columnSpacing={3}
                    sx={{flexGrow: 1}}
                >
                    {listingCards.map((listing) => (
                        <Grid item key={listing._id} xs={12} sm={6} md={4} lg={3}>
                            <ListingCard listing={listing}/>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </>
    );
}
}

export default ListingGrid;