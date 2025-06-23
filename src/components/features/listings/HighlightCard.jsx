import {
    Card,
    CardContent,
    Typography,
    Box,
    Grid,
    Chip
} from '@mui/material';
import {
    LocationOn,
    Timer,
    LocalOffer,
    ThumbUp,
    Speed
} from '@mui/icons-material';
import { useState, useEffect } from 'react';

function HighlightCard({ listing }) {
    const [timeRemaining, setTimeRemaining] = useState('');

    // Format price to EUR
    const formatPrice = (price) => {
        return new Intl.NumberFormat('de-DE', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 0,
        }).format(price);
    };

    // Format kilometers
    const formatKilometers = (km) => {
        return new Intl.NumberFormat('de-DE').format(km) + ' km';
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
        const timer = setInterval(updateTimer, 60000); // Update every minute for featured card

        return () => clearInterval(timer);
    }, [listing.end_time]);

    const handleCardClick = () => {
        console.log('Navigate to featured listing:', listing.id);
    };

    // Placeholder images if not available
    const mainImage = listing.first_image || 'https://placehold.co/600x400/e0e0e0/666666?text=Car+Image';
    const smallImages = [
        listing.interior_image || 'https://placehold.co/200x150/e0e0e0/666666?text=Interior',
        listing.engine_image || 'https://placehold.co/200x150/e0e0e0/666666?text=Engine',
        listing.detail_image || 'https://placehold.co/200x150/e0e0e0/666666?text=Details'
    ];

    return (
        <Card
            sx={{
                maxWidth: '100%',
                cursor: 'pointer',
                transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: 8,
                },
                mb: 4
            }}
            onClick={handleCardClick}
        >
            {/* Image Section */}
            <Grid container spacing={1} sx={{ height: 300 }}>
                {/* Large Image */}
                <Grid item xs={12} md={8}>
                    <Box
                        component="img"
                        src={mainImage}
                        alt={`${listing.make} ${listing.model}`}
                        sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            borderRadius: '4px 0 0 0'
                        }}
                    />
                </Grid>
                
                {/* Three Small Images */}
                <Grid item xs={12} md={4}>
                    <Grid container direction="column" spacing={1} sx={{ height: '100%' }}>
                        {smallImages.map((image, index) => (
                            <Grid item key={index} xs={4}>
                                <Box
                                    component="img"
                                    src={image}
                                    alt={`${listing.make} ${listing.model} detail ${index + 1}`}
                                    sx={{
                                        width: '100%',
                                        height: '98px',
                                        objectFit: 'cover',
                                        borderRadius: index === 0 ? '0 4px 0 0' : '0'
                                    }}
                                />
                            </Grid>
                        ))}
                    </Grid>
                </Grid>
            </Grid>

            {/* Content Section */}
            <CardContent sx={{ p: 3 }}>
                <Grid container spacing={3}>
                    {/* Left Side - Car Info */}
                    <Grid item xs={12} md={6}>
                        {/* Car Title */}
                        <Typography variant="h4" component="h2" sx={{ fontWeight: 'bold', mb: 1 }}>
                            {listing.year} {listing.make} {listing.model}
                        </Typography>

                        {/* Basic Info */}
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Speed sx={{ fontSize: 18, color: 'text.secondary', mr: 0.5 }} />
                                <Typography variant="body1" color="text.secondary">
                                    {formatKilometers(listing.kilometers)}
                                </Typography>
                            </Box>
                            
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <LocationOn sx={{ fontSize: 18, color: 'text.secondary', mr: 0.5 }} />
                                <Typography variant="body1" color="text.secondary">
                                    {listing.location}
                                </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <ThumbUp sx={{ fontSize: 18, color: 'text.secondary', mr: 0.5 }} />
                                <Typography variant="body1" color="text.secondary">
                                    {listing.vote_count} votes
                                </Typography>
                            </Box>
                        </Box>

                        {/* Reserve Status */}
                        {listing.reserve_met && (
                            <Chip
                                label="Reserve Met"
                                color="success"
                                sx={{ mb: 2 }}
                            />
                        )}
                    </Grid>

                    {/* Right Side - Bidding Info */}
                    <Grid item xs={12} md={6}>
                        <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                            {/* Time Remaining */}
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'flex-start', md: 'flex-end' }, mb: 2 }}>
                                <Timer sx={{ fontSize: 20, color: 'error.main', mr: 0.5 }} />
                                <Typography variant="h6" color="error.main" sx={{ fontWeight: 'bold' }}>
                                    {timeRemaining}
                                </Typography>
                            </Box>

                            {/* Current Bid */}
                            <Box sx={{ mb: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'flex-start', md: 'flex-end' }, mb: 0.5 }}>
                                    <LocalOffer sx={{ fontSize: 18, color: 'text.secondary', mr: 0.5 }} />
                                    <Typography variant="body1" color="text.secondary">
                                        Current High Bid
                                    </Typography>
                                </Box>
                                <Typography
                                    variant="h3"
                                    component="p"
                                    sx={{
                                        fontWeight: 'bold',
                                        color: 'primary.main',
                                        textAlign: { xs: 'left', md: 'right' }
                                    }}
                                >
                                    {formatPrice(listing.current_high_bid)}
                                </Typography>
                            </Box>

                            {/* Starting Bid */}
                            <Typography variant="body2" color="text.secondary" sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                                Started at {formatPrice(listing.starting_bid)}
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
}

export default HighlightCard;