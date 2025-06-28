import {
    Card,
    CardMedia,
    CardContent,
    Typography,
    Box
} from '@mui/material';
import {
    LocationOn,
    Timer,
    LocalOffer
} from '@mui/icons-material';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function ListingCard({listing}) {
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
                minWidth: 353,
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
                transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6,
                }
            }}
            onClick={handleCardClick}
        >
            {/* Image */}
            <CardMedia
                component="img"
                height="180"
                image={listing.first_image}
                alt={`${listing.make} ${listing.model}`}
                sx={{objectFit: 'cover'}}
            />
            {/* Content */}
            <CardContent sx={{flexGrow: 1, display: 'flex', flexDirection: 'column'}}
                >
                {/* Car title */}
                <Typography variant="h5" color="text.secondary" sx={{mb: 1}}>
                    {listing.car?.title}
                </Typography>


                
                <Typography variant="h6" component="h3" sx={{fontWeight: 'bold', mb: 1}}>
                    {listing.car?.modelyear} {listing.car?.make} {listing.car?.model}
                </Typography>

                {/* Kilometers */}
                <Typography variant="body2" color="text.secondary" sx={{mb: 1}}>
                    {listing.car?.kilometers !== undefined ? formatKilometers(listing.car.kilometers) : ''}
                </Typography>

                {/* Location */}
                <Box sx={{display: 'flex', alignItems: 'center', mb: 1}}>
                    <LocationOn sx={{fontSize: 16, color: 'text.secondary', mr: 0.5}}/>
                    <Typography variant="body2" color="text.secondary">
                        {typeof listing.location === 'object'
                            ? `${listing.location.city}, ${listing.location.state}`
                            : listing.location}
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

                {/* Pricing section */}
                <Box>
                    <Box sx={{display: 'flex', alignItems: 'center', mb: 0.5}}>
                        <LocalOffer sx={{fontSize: 16, color: 'text.secondary', mr: 0.5}}/>
                        <Typography variant="body2" color="text.secondary">
                            Current Bid
                        </Typography>
                    </Box>
                    <Typography
                        variant="h5"
                        component="p"
                        sx={{
                            fontWeight: 'bold',
                            color: 'primary.main'
                        }}
                    >
                        {formatPrice(listing.current_high_bid)}
                    </Typography>

                    {/* Vote count */}
                    <Typography variant="caption" color="text.secondary">
                        {listing.vote_count} votes
                    </Typography>
                </Box>
            </CardContent>
        </Card>
    );
}

export default ListingCard;