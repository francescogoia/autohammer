import { Container, Typography, Box, CircularProgress } from '@mui/material';
import { useEffect, useState } from "react";
import ListingGrid from '../components/features/listings/ListingGrid.jsx';
import FeaturedListings from '../components/features/listings/FeaturedListings.jsx';

function LandingPage() {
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
            // console.log("Fetched data:", data);
            // console.log("Extracted cards:", data.cards);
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
            <CircularProgress
                sx={{position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)'}}
            />
        );
    }

    if (error) {
        return (
            <Container maxWidth="xl" sx={{py: 4}}>
                <h2>Error: {error}</h2>
            </Container>
        );
    }

    return (
        <>
            {/* Featured Listings - Full Width */}
            <FeaturedListings featuredCards={featuredCards} />

            {/* Regular Listings Grid */}
            <ListingGrid listingCards={listingCards} />
        </>
    );
}

export default LandingPage;