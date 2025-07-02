import {Box, Container, Typography, IconButton} from '@mui/material';
import {ArrowBackIos, ArrowForwardIos} from '@mui/icons-material';
import FeaturedCard from './FeaturedCard.jsx';
import {useRef} from "react";

function FeaturedListings({ featuredCards = [] }) {
    const scrollRef = useRef(null);

    const getCardWidth = () => {
        if (scrollRef.current) {
            const firstCard = scrollRef.current.querySelector('[data-featured-element]');
            if (firstCard) {
                return firstCard.getBoundingClientRect().width;
            }
        }
        return window.innerWidth >= 1200 ? window.innerWidth * 0.5 : window.innerWidth; // fallback: 50% for lg+, 100% for smaller
    };

    const scrollLeft = () => {
        if (scrollRef.current) {
            const cardWidth = getCardWidth();
            scrollRef.current.scrollBy({ left: -cardWidth, behavior: 'smooth' });
        }
    };

    const scrollRight = () => {
        if (scrollRef.current) {
            const cardWidth = getCardWidth();
            scrollRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
        }
    };

    if (featuredCards.length === 0) {
        return null;
    }

    return (
        <Container maxWidth="xl" sx={{ mb: 6, bgcolor: 'background.default', py: 4 }}>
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
                    <Box 
                        key={`featured-${listing._id}`} 
                        sx={{ 
                            flexGrow: 0,
                            flexShrink: 0,
                            flexBasis: { xs: 'calc(100% - 24px)', lg: 'calc(50% - 12px)' },
                            minWidth: 0,
                            '& > *': { minWidth: 'unset !important', width: '100%' }
                        }} 
                        data-featured-element
                    >
                        <FeaturedCard listing={listing} />
                    </Box>
                ))}
            </Box>
        </Container>
    );
}

export default FeaturedListings;