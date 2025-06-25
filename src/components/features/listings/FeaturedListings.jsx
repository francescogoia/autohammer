import {Box, Container, Typography, IconButton} from '@mui/material';
import {ArrowBackIos, ArrowForwardIos} from '@mui/icons-material';
import FeaturedCard from './FeaturedCard.jsx';
import {useRef} from "react";

function FeaturedListings({ featuredCards = [] }) {
    const scrollRef = useRef(null);

    const scrollLeft = () => {
        if (scrollRef.current) {
            const cardWidth = window.innerWidth * 0.6667 + 24; // 66.67vw + gap
            scrollRef.current.scrollBy({ left: -cardWidth, behavior: 'smooth' });
        }
    };

    const scrollRight = () => {
        if (scrollRef.current) {
            const cardWidth = window.innerWidth * 0.6667 + 24; // 66.67vw + gap
            scrollRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
        }
    };

    if (featuredCards.length === 0) {
        return null;
    }

    return (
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
                    width: '100%',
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
                    <Box key={`featured-${listing._id}`} sx={{ minWidth: '33.33vw', maxWidth: '33.33vw', flexShrink: 0 }}>
                        <FeaturedCard listing={listing} />
                    </Box>
                ))}
            </Box>
        </Box>
    );
}

export default FeaturedListings;