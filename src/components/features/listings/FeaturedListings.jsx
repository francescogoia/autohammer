import {Box, Container, Typography, IconButton} from '@mui/material';
import {ArrowBackIos, ArrowForwardIos} from '@mui/icons-material';
import FeaturedCard from './FeaturedCard.jsx';
import {useRef} from "react";

function FeaturedListings({ featuredCards = [] }) {
    const scrollRef = useRef(null);

    const scrollLeft = () => {
        if (scrollRef.current) {
            const container = scrollRef.current;
            const cardWidth = container.firstChild?.offsetWidth || 0;
            const gap = 24; // Match the gap in pixels
            container.scrollBy({
                left: -(cardWidth + gap),
                behavior: 'smooth'
            });
        }
    };

    const scrollRight = () => {
        if (scrollRef.current) {
            const container = scrollRef.current;
            const cardWidth = container.firstChild?.offsetWidth || 0;
            const gap = 24; // Match the gap in pixels
            container.scrollBy({
                left: cardWidth + gap,
                behavior: 'smooth'
            });
        }
    };

    if (featuredCards.length === 0) {
        return null;
    }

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
                {/* Header with navigation */}
                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 3
                }}>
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

                {/* Scrollable container */}
                <Box
                    ref={scrollRef}
                    sx={{
                        display: 'flex',
                        gap: 3,
                        overflowX: 'auto',
                        overflowY: 'hidden',
                        scrollBehavior: 'smooth',
                        pb: 2,
                        // Hide scrollbar but keep functionality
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
                        <Box
                            key={`featured-${listing._id}`}
                            sx={{
                                flexGrow: 0,
                                flexShrink: 0,
                                // Show 2 cards by default (50% each), single card on small screens
                                width: {
                                    xs: 'calc(100% - 24px)', // Single card on mobile
                                    sm: 'calc(50% - 12px)',  // 2 cards on tablet and up
                                    md: 'calc(50% - 12px)',  // 2 cards on desktop
                                    lg: 'calc(50% - 12px)',  // 2 cards on large
                                    xl: 'calc(50% - 12px)'   // 2 cards on xl
                                },
                                minWidth: '300px'
                            }}
                        >
                            <FeaturedCard listing={listing} />
                        </Box>
                    ))}
                </Box>
            </Container>
        </Box>
    );
}

export default FeaturedListings;