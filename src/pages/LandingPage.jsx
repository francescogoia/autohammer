import { Container, Typography, Box } from '@mui/material';
import ListingGrid from '../components/features/listings/ListingGrid.jsx';

function LandingPage() {
    return (
        <Container maxWidth="xl">
            <Box sx={{ py: 4 }}>
                {/* Hero Section */}
                <Box sx={{ textAlign: 'center', mb: 6 }}>
                    <Typography variant="h2" component="h1" gutterBottom>
                        Welcome to AutoHammer
                    </Typography>
                    <Typography variant="h5" color="text.secondary" sx={{ mb: 4 }}>
                        Find your next car at auction
                    </Typography>
                </Box>

                {/* Featured Listings */}
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h4" component="h2" gutterBottom>
                        Current Auctions
                    </Typography>
                    <ListingGrid />
                </Box>
            </Box>
        </Container>
    );
}

export default LandingPage;