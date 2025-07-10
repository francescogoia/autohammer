import {
    Card,
    CardMedia,
    CardContent,
    Typography,
    Box,
    Chip
} from '@mui/material';
import {
    LocationOn,
    Timer,
    LocalOffer,
    Speed,
    UnfoldMore,
    Star
} from '@mui/icons-material';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function ListingCard({listing}) {

    // console.log("ListingCard props:", listing);

    const [timeRemaining, setTimeRemaining] = useState('');
    const [imageError, setImageError] = useState(false);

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

    // Calculate time remaining with granular precision
    const getTimeRemaining = (endTime) => {
        const now = new Date();
        const end = new Date(endTime);
        const diff = end - now;

        if (diff <= 0) return 'Ended';

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        // More than 24 hours: show days and hours
        if (days > 0) {
            return `${days}d ${hours}h`;
        }
        // More than 1 hour but less than 24h: show hours and minutes
        else if (hours > 0) {
            return `${hours}h ${minutes}m`;
        }
        // Less than 1 hour: show minutes and seconds
        else if (minutes > 0) {
            return `${minutes}m ${seconds}s`;
        }
        // Less than 1 minute: show seconds only
        else {
            return `${seconds}s`;
        }
    };

    // Real-time updates
    useEffect(() => {
        const updateTimer = () => {
            setTimeRemaining(getTimeRemaining(listing.end_time));
        };

        // Initial calculation
        updateTimer();

        // Determine update interval based on time remaining
        const getUpdateInterval = () => {
            const now = new Date();
            const end = new Date(listing.end_time);
            const diff = end - now;

            if (diff <= 0) return null; // Don't update if ended

            const hours = Math.floor(diff / (1000 * 60 * 60));

            // Update every second if less than 1 hour
            if (hours < 1) return 1000;
            // Update every minute if less than 24 hours
            if (hours < 24) return 60000;
            // Update every hour if more than 24 hours
            return 3600000;
        };

        const interval = getUpdateInterval();
        let timer;

        if (interval) {
            timer = setInterval(updateTimer, interval);
        }

        // Cleanup timer on unmount
        return () => {
            if (timer) clearInterval(timer);
        };
    }, [listing.end_time]);

    const navigate = useNavigate();
    // Handle card click to navigate to listing details
    const handleCardClick = () => {
        navigate(`/listing/${listing._id}`);
    };


    return (
        <Card
            sx={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
                transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                bgcolor: 'grey.50',
                position: 'relative',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6,
                }
            }}
            onClick={handleCardClick}
        >
            {/* Image Container */}
            <Box sx={{ position: 'relative' }}>
                {imageError || !listing.images?.exterior?.[0] ? (
                    <Box
                        sx={{
                            height: 240,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: 'grey.200',
                            color: 'grey.600'
                        }}
                    >
                        <Typography variant="body2">No Image Available</Typography>
                    </Box>
                ) : (
                    <CardMedia
                        component="img"
                        height="240"
                        image={listing.images?.exterior?.[0]}
                        alt={`${listing.make} ${listing.model}`}
                        sx={{objectFit: 'cover'}}
                        onError={() => setImageError(true)}
                    />
                )}
                
                {/* Make and model overlay - top left */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: 12,
                        left: 12,
                        bgcolor: 'white',
                        color: 'black',
                        px: 2,
                        py: 0.75,
                        borderRadius: 2,
                        fontSize: '0.875rem',
                        fontWeight: 'bold',
                        boxShadow: '0 6px 16px rgba(0,0,0,0.5), 0 2px 4px rgba(0,0,0,0.3)',
                        backdropFilter: 'blur(16px)',
                        border: '2px solid rgba(255, 255, 255, 0.8)',
                        display: 'inline-block'
                    }}
                >
                    {listing.year} {listing.make} {listing.model}
                </Box>

                {/* Featured icon - top right */}
                {listing.is_featured && (
                    <Box
                        sx={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            bgcolor: 'primary.main',
                            color: 'white',
                            p: 0.5,
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.4), 0 2px 4px rgba(0,0,0,0.3)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid',
                            borderColor: 'primary.main',
                            width: 28,
                            height: 28
                        }}
                    >
                        <Star sx={{ fontSize: 18 }} />
                    </Box>
                )}

                {/* Vote count chip positioned at bottom right of image */}
                <Chip
                    icon={<UnfoldMore sx={{ fontSize: '14px !important' }} />}
                    label={listing.vote_count}
                    size="small"
                    sx={{
                        position: 'absolute',
                        bottom: 12,
                        right: 12,
                        bgcolor: 'rgba(255, 255, 255, 0.7)',
                        color: 'text.primary',
                        fontSize: '0.75rem',
                        fontWeight: 'medium',
                        boxShadow: '0 6px 16px rgba(0,0,0,0.5), 0 2px 4px rgba(0,0,0,0.3)',
                        backdropFilter: 'blur(16px)',
                        '& .MuiChip-label': {
                            px: 1
                        },
                        '& .MuiChip-icon': {
                            color: 'text.primary'
                        }
                    }}
                />
            </Box>
            {/* Content */}
            <CardContent sx={{flexGrow: 1, display: 'flex', flexDirection: 'column'}}
            >

                {/* Kilometers */}
                {listing.kilometers !== undefined && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 'bold' }}>
                        <Speed sx={{fontSize: 16}}/>
                        {formatKilometers(listing.kilometers)}
                    </Typography>
                )}

                {/* Location */}
                <Box sx={{display: 'flex', alignItems: 'center', mb: 1}}>
                    <LocationOn sx={{fontSize: 16, color: 'text.secondary', mr: 0.5}}/>
                    <Typography variant="body2" color="text.secondary">
                        {typeof listing.location === 'object'
                            ? `${listing.location.postalCode}, ${listing.location.city} `
                            : listing.location || ''}
                    </Typography>
                </Box>

                {/* Time remaining */}
                <Box sx={{display: 'flex', alignItems: 'center', mb: 2}}>
                    <Timer sx={{fontSize: 16, color: 'text.secondary', mr: 0.5}}/>
                    <Typography variant="body2" color="text.secondary">
                        {timeRemaining}
                    </Typography>
                </Box>

                {/* Spacer to push pricing to bottom */}
                <Box sx={{flexGrow: 1}}/>

                {/* Bottom row with time remaining (left) and pricing (right) */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    {/* Time remaining - bottom left */}
                    <Box
                        sx={{
                            bgcolor: 'black',
                            color: 'white',
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.875rem',
                            fontWeight: 'bold',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.5,
                            width: 'fit-content'
                        }}
                    >
                        <Timer sx={{fontSize: 16}}/>
                        {timeRemaining}
                    </Box>

                    {/* Pricing - bottom right */}
                    <Box
                        sx={{
                            bgcolor: '#FA2223',
                            color: 'white',
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.875rem',
                            fontWeight: 'bold',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.5,
                            width: 'fit-content'
                        }}
                    >
                        <LocalOffer sx={{fontSize: 16}}/>
                        {formatPrice(listing.current_high_bid)}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
}

export default ListingCard;