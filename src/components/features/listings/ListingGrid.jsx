import {Box, Container, Typography} from '@mui/material';
import ListingCard from './ListingCard.jsx';
import { useEffect, useState } from 'react';

// Temporary mock data - replace with real API data later

// Example API fetch (replace URL with your real endpoint)
function useListings() {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch('http://localhost:5001/api/listings')
            .then(async (res) => {
                if (!res.ok) throw new Error('Failed to fetch listings');
                const contentType = res.headers.get('content-type');
                if (!contentType || !contentType.includes('application/json')) {
                    throw new Error('Invalid JSON response from server');
                }
                return res.json();
            })
            .then((data) => {
                setListings(data);
            })
            .catch((err) => setError(err))
            .finally(() => setLoading(false));
    }, []);
    return {listings, loading, error};
}

function ListingGrid() {
    const { listings, loading, error } = useListings();

    if (loading) return <Container maxWidth="xl" sx={{ py: 4 }}>Loading...</Container>;
    if (error) return <Container maxWidth="xl" sx={{ py: 4 }}>Error: {error.message}</Container>;

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            <Box
                sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 3,
                    '& > *': {
                        flex: '1 1 calc(33.333% - 16px)',
                        '@media (max-width: 900px)': {
                            flex: '1 1 calc(50% - 12px)'
                        },
                        '@media (max-width: 600px)': {
                            flex: '1 1 100%'
                        }
                    }
                }}
            >
                {listings.map((listing) => (
                    <ListingCard key={listing._id} listing={listing} />
                ))}
            </Box>
        </Container>
    );
}

export default ListingGrid;