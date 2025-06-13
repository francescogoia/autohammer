import {Grid, Container} from '@mui/material';
import ListingCard from './ListingCard.jsx';

// Temporary mock data - replace with real API data later
const mockListings = [
    {
        id: 1,
        make: 'BMW',
        model: 'M3',
        year: 2021,
        kilometers: 25000,
        first_image: 'https://placehold.co/600x400',
        current_high_bid: 45000,
        end_time: '2025-06-30T18:00:00Z',
        location: 'Munich, Bavaria',
        vote_count: 12,
        starting_bid: 40000,
        reserve_met: true
    },
    {
        id: 2,
        make: 'Audi',
        model: 'A4',
        year: 2020,
        kilometers: 30000,
        first_image: 'https://placehold.co/600x400',
        current_high_bid: 28000,
        end_time: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(), // 3 hours from now
        location: 'Berlin, Brandenburg',
        vote_count: 8,
        starting_bid: 25000,
        reserve_met: false
    },
    {
        id: 3,
        make: 'Mercedes',
        model: 'C-Class',
        year: 2022,
        kilometers: 15000,
        first_image: 'https://placehold.co/600x400',
        current_high_bid: 52000,
        end_time: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString(), // 1 hour from now
        location: 'Frankfurt, Hesse',
        vote_count: 15,
        starting_bid: 48000,
        reserve_met: true
    },
    {
        id: 4,
        make: 'Volkswagen',
        model: 'Golf GTI',
        year: 2019,
        kilometers: 45000,
        first_image: 'https://placehold.co/600x400',
        current_high_bid: 22000,
        end_time: '2025-01-02T14:00:00Z',
        location: 'Hamburg, Hamburg',
        vote_count: 6,
        starting_bid: 20000,
        reserve_met: false
    },
];

function ListingGrid() {
    return (
        <Container maxWidth="xl" sx={{py: 4}}>
            <Grid
                container
                rowSpacing={3}
                columnSpacing={3}
                sx={{flexGrow: 1}}
            >
                {mockListings.map((listing) => (
                    <Grid item key={listing.id} xs={12} sm={6} md={4} lg={3}>
                        <ListingCard listing={listing}/>
                    </Grid>
                ))}
            </Grid>
        </Container>
    );
}

export default ListingGrid;