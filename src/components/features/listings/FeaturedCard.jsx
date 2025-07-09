import {
    Card,
    CardContent,
    Typography,
    Box,
    Grid
} from '@mui/material';
import {
    LocationOn,
    Timer,
    ThumbUp,
    Speed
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

    const navigate = useNavigate();
    // Handle card click to navigate to listing details
    const handleCardClick = () => {
        console.log('Navigate to featured listing:', listing.id);
        navigate(`/listing/${listing._id}`);
    };

    // Extract images from the new backend structure
    const mainImage = (listing.images?.exterior?.[0]) || 'https://placehold.co/600x400/e0e0e0/666666?text=Car+Image';
    const smallImages = [
        (listing.images?.interior?.[0]) || 'https://placehold.co/200x150/e0e0e0/666666?text=Interior',
        (listing.images?.mechanical?.[0]) || (listing.images?.interior?.[1]) || (listing.images?.exterior?.[1]) || 'https://placehold.co/200x150/e0e0e0/666666?text=Engine'
    ];

    return (
        <Card
            sx={{
                maxWidth: '100%',
                minWidth: 500,
                height: 'auto',
                cursor: 'pointer',
                transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                borderRadius: 2,
                overflow: 'hidden',
                boxShadow: 3,
                border: '1px solid',
                borderColor: 'divider',
                p: 2,
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 12,
                },
                mb: 4
            }}
            onClick={handleCardClick}
        >
            {/* Image Gallery Section */}
            <Box sx={{ display: 'flex', height: 200, gap: 1 }}>
                {/* Main Hero Image */}
                <Box sx={{ position: 'relative', flex: '2'}}>
                    <Box
                        component="img"
                        src={mainImage}
                        alt={`${listing.year} ${listing.make} ${listing.model}`}
                        sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            borderRadius: '4px 0 0 4px'
                        }}
                    />
                    
                    {/* Featured Badge */}
                    <Box
                        sx={{
                            position: 'absolute',
                            top: 12,
                            left: 12,
                            bgcolor: 'primary.main',
                            color: 'white',
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                            letterSpacing: 0.5
                        }}
                    >
                        Featured
                    </Box>

                    {/* Reserve Status */}
                    {listing.reserve_met && (
                        <Box
                            sx={{
                                position: 'absolute',
                                bottom: 12,
                                left: 12,
                                bgcolor: 'success.main',
                                color: 'white',
                                px: 1.5,
                                py: 0.5,
                                borderRadius: 1,
                                fontSize: '0.75rem',
                                fontWeight: 'bold'
                            }}
                        >
                            Reserve Met
                        </Box>
                    )}
                </Box>

                {/* Side Images */}
                <Box sx={{ flex: '1', display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {smallImages.map((image, index) => (
                        <Box 
                            key={index}
                            sx={{ 
                                flex: 1, 
                                position: 'relative',
                                minHeight: 0
                            }}
                        >
                            <Box
                                component="img"
                                src={image}
                                alt={`${listing.make} ${listing.model} detail ${index + 1}`}
                                sx={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    borderRadius: index === 0 ? '0 4px 0 0' : '0 0 4px 0'
                                }}
                            />
                        </Box>
                    ))}
                </Box>
            </Box>

            {/* Content Section */}
            <CardContent sx={{ p: 2, minHeight: 200, maxHeight: 200 }}>
                {/* Car Title */}
                <Typography 
                    variant="h4" 
                    component="h2" 
                    sx={{ 
                        fontWeight: 'bold', 
                        mb: 2, 
                        lineHeight: 1.2,
                        fontSize: { xs: '1.75rem', md: '2rem' }
                    }}
                >
                    {listing.year} {listing.make} {listing.model}
                </Typography>

                {/* Three Column Layout */}
                <Grid container spacing={3}>
                    {/* Left Side - Basic Car Details */}
                    <Grid item xs={12} md={4}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Speed sx={{ fontSize: 20, color: 'text.secondary', mr: 1 }} />
                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {formatKilometers(listing.kilometers)}
                                </Typography>
                            </Box>
                            
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <LocationOn sx={{ fontSize: 20, color: 'text.secondary', mr: 1 }} />
                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {listing.location.city}, {listing.location.postalCode}, {listing.location.country}
                                </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <ThumbUp sx={{ fontSize: 20, color: 'text.secondary', mr: 1 }} />
                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {listing.vote_count} votes
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Middle - Additional Details */}
                    <Grid item xs={12} md={4}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            <Box>
                                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                    Engine
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {listing.engine || 'N/A'}
                                </Typography>
                            </Box>
                            
                            <Box>
                                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                    Transmission
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {listing.transmission || 'N/A'}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Right Side - Bidding Info */}
                    <Grid item xs={12} md={4}>
                        <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                            {/* Time Remaining */}
                            <Box sx={{ mb: 2 }}>
                                <Box
                                    sx={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 0.5,
                                        bgcolor: timeRemaining === 'Ended' ? 'grey.500' : 'error.main',
                                        color: 'white',
                                        px: 1.5,
                                        py: 0.5,
                                        borderRadius: 1,
                                        fontSize: '0.875rem'
                                    }}
                                >
                                    <Timer sx={{ fontSize: 16 }} />
                                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                        {timeRemaining}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Current Bid */}
                            <Box sx={{ mb: 1 }}>
                                <Typography 
                                    variant="body2" 
                                    color="text.secondary" 
                                    sx={{ 
                                        textAlign: { xs: 'left', md: 'right' },
                                        fontWeight: 500,
                                        mb: 0.5
                                    }}
                                >
                                    Current High Bid
                                </Typography>
                                <Typography
                                    variant="h3"
                                    component="p"
                                    sx={{
                                        fontWeight: 'bold',
                                        color: 'primary.main',
                                        textAlign: { xs: 'left', md: 'right' },
                                        fontSize: { xs: '1.875rem', md: '2.25rem' },
                                        lineHeight: 1.2
                                    }}
                                >
                                    {formatPrice(listing.current_high_bid)}
                                </Typography>
                            </Box>

                        </Box>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
}

export default FeaturedCard;