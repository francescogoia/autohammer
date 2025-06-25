import {Grid, Container, Typography} from '@mui/material';
import ListingCard from './ListingCard.jsx';

function ListingGrid({ listings = [] }) {
    if (listings.length === 0) {
        return (
            <Container maxWidth="xl" sx={{py: 4}}>
                <h2>No listings available at this time.</h2>
            </Container>
        );
    }

    return (
        <Container maxWidth="xl" sx={{py: 4}}>
            <Typography variant="h4" component="h2" sx={{ fontWeight: 'bold', mb: 3 }}>
                All Auctions
            </Typography>
            <Grid
                container
                rowSpacing={3}
                columnSpacing={3}
                sx={{flexGrow: 1}}
            >
                {listings.map((listing) => (
                    <Grid item key={listing._id} xs={12} sm={6} md={4} lg={3}>
                        <ListingCard listing={listing}/>
                    </Grid>
                ))}
            </Grid>
        </Container>
    );
}

export default ListingGrid;