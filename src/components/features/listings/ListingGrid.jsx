import {Box, Container, Typography} from '@mui/material';
import ListingCard from './ListingCard.jsx';

// Temporary mock data - replace with real API data later

function ListingGrid({ listingCards = [] }) {

    // console.log("ListingGrid props:", listingCards);

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        md: 'repeat(4, 1fr)'
                    },
                    gap: 3
                }}
            >
                {listingCards.map((listing) => (
                    <ListingCard key={listing._id} listing={listing} />
                ))}
            </Box>
        </Container>
    );
}

export default ListingGrid;