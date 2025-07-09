import {
    Card,
    Box
} from '@mui/material';
import {
    Timer
} from '@mui/icons-material';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function FeaturedCard({ listing }) {
    const [timeRemaining, setTimeRemaining] = useState('');

    // Format price to EUR
    const formatPrice = (price) => {
        return new Intl.NumberFormat('de-DE', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 0,
        }).format(price);
    };

    // Calculate time remaining
    const getTimeRemaining = (endTime) => {
        const now = new Date();
        const end = new Date(endTime);
        const diff = end - now;

        if (diff <= 0) return 'Ended';

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        if (days > 0) {
            return `${days}d ${hours}h`;
        } else if (hours > 0) {
            return `${hours}h ${minutes}m`;
        } else {
            return `${minutes}m`;
        }
    };

    // Timer updates
    useEffect(() => {
        const updateTimer = () => {
            setTimeRemaining(getTimeRemaining(listing.end_time));
        };

        updateTimer();
        const timer = setInterval(updateTimer, 60000);

        return () => clearInterval(timer);
    }, [listing.end_time]);

    const navigate = useNavigate();

    const handleCardClick = () => {
        navigate(`/listing/${listing._id}`);
    };

    // Extract main image
    const mainImage = (listing.images?.exterior?.[0]) || 'https://placehold.co/600x400/e0e0e0/666666?text=Car+Image';

    return (
        <Card
            sx={{
                width: '100%',
                cursor: 'pointer',
                transition: 'all 0.2s ease-in-out',
                borderRadius: 2,
                overflow: 'hidden',
                boxShadow: 3,
                border: '1px solid',
                borderColor: 'divider',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6,
                },
            }}
            onClick={handleCardClick}
        >
            {/* Image Container with 16:10 aspect ratio */}
            <Box
                sx={{
                    position: 'relative',
                    width: '100%',
                    paddingTop: '62.5%', // 16:10 aspect ratio
                    bgcolor: 'grey.100',
                    overflow: 'hidden'
                }}
            >
                <Box
                    component="img"
                    src={mainImage}
                    alt={`${listing.year} ${listing.make} ${listing.model}`}
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                    }}
                />
                {/* Top Right overlay */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        bgcolor: 'primary.main',
                        color: 'white',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 1,
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        textTransform: 'uppercase'
                    }}
                >
                    Featured
                </Box>

                {/* Bottom Left overlays */}
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: 12,
                        left: 12,
                        display: 'flex',
                        gap: 1,
                        flexDirection: 'column',
                        alignItems: 'flex-start'
                    }}
                >
                    <Box
                        sx={{
                            bgcolor: 'rgba(255, 255, 255, 0.95)',
                            color: 'text.primary',
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.875rem',
                            fontWeight: 'bold',
                            display: 'flex',
                            alignItems: 'center',
                            backdropFilter: 'blur(8px)',
                            gap: 0.5,
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                        }}
                    >
                        {listing.make} {listing.model}
                    </Box>
                    <Box
                        sx={{
                            bgcolor: '#FA2223',
                            color: 'white',
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.875rem',
                            fontWeight: 'bold',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                        }}
                    >
                        {formatPrice(listing.current_high_bid)}
                    </Box>

                    <Box
                        sx={{
                            bgcolor: 'rgb(118,123,141)',
                            color: 'white',
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.875rem',
                            fontWeight: 'bold',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            backdropFilter: 'blur(8px)',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                        }}
                    >
                        <Timer sx={{ fontSize: 16 }} />
                        {timeRemaining}
                    </Box>
                </Box>

                )}
            </Box>
        </Card>
    );
}

export default FeaturedCard;