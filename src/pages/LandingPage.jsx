import { Box, CircularProgress,Typography, Container,Chip } from '@mui/material';
import { useEffect, useState } from "react";
import { useSearchParams } from 'react-router-dom';
import ListingGrid from '../components/features/listings/ListingGrid.jsx';
import FeaturedListings from '../components/features/listings/FeaturedListings.jsx';
import AutoHammerIcon from '../assets/autoHammerIcon.jsx';

function LandingPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [listingCards, setListingCards] = useState([]);
    const [featuredCards, setFeaturedCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    /**
     * Fetches both regular listings and featured from backend API
     * @returns {Promise<void>}
     */
    const fetchListingCards = async () => {
        try {
            setLoading(true);

            const token = localStorage.getItem('token');
            const headers = {'Content-Type': 'application/json'};
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch('http://localhost:5001/api/listings/cards', {
                headers: headers
            });

            if (!response.ok) {
                throw new Error('Failed to fetch listing cards');
            }
            const data = await response.json();
            setListingCards(data.cards);

            // Fetch featured cards from separate endpoint
            const featuredResponse = await fetch('http://localhost:5001/api/listings/featured', {
                headers: headers
            });

            if (!featuredResponse.ok) {
                throw new Error('Failed to fetch featured cards');
            }
            const featuredData = await featuredResponse.json();
            setFeaturedCards(featuredData.cards);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchListingCards();
    }, []);

    if (loading) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh'
            }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                px: 2
            }}>
                <h2>Error: {error}</h2>
            </Box>
        );
    }

    return (
        <div>
            {/* Logo and short business description */}
            <Box
  sx={{
    pt:4,
    px: 2,
    backgroundColor: '#fff',
  }}
>
  <Container maxWidth="md">
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 3,
        textAlign: { xs: 'center', sm: 'left' },
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          flexShrink: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: 'auto',
        }}
      >
        <AutoHammerIcon style={{ width: 110, height: 72 }} />
      </Box>

      {/* Text */}
      <Box>
        <Typography
          variant="h3"
          fontWeight={700}
          sx={{
            fontSize: { xs: '1.75rem', md: '2.5rem' },
            color: 'text.primary',
            mb: 1,
            textAlign: 'left'
            
          }}
        >
          The Marketplace for Car Auctions
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ maxWidth: 600,textAlign: 'left' }}
        >
          Discover and auction your dream car – safe, transparent, and just a few clicks away.
        </Typography>
      </Box>
    </Box>
  </Container>
</Box>



            <Box sx={{ width: '100%', overflow: 'hidden' }}>
                {/* Featured Listings */}
                <FeaturedListings featuredCards={featuredCards} />
            </Box>
            <Box sx={{ width: '100%', overflow: 'hidden' }}>
                {/* Regular Listings Grid - removed centering wrapper */}
                <ListingGrid 
                    listingCards={listingCards} 
                    setSearchParams={setSearchParams}
                    onSortChange={(sortedCards) => {
                        setListingCards(sortedCards);
                    }}
                />
            </Box>
        </div>
    );
}

export default LandingPage;