// Create: Frontend/src/pages/TermsAndConditions.jsx
import React from 'react';
import { Container, Typography, Paper, Box } from '@mui/material';

const TermsAndConditions = () => {
return (
    <Container maxWidth="md" sx={{ py: 4 }}>
        <Paper elevation={2} sx={{ p: 4 }}>
            <Typography variant="h3" gutterBottom align="center">
                Terms and Conditions
            </Typography>
            
            <Typography variant="h5" gutterBottom sx={{ mt: 4 }}>
                1. Acceptance of Terms
            </Typography>
            <Typography variant="body1" paragraph>
                By accessing and using our car auction platform, you accept and agree to be bound by the terms and provision of this agreement.
            </Typography>
            
            <Typography variant="h5" gutterBottom sx={{ mt: 3 }}>
                2. Listing Requirements
            </Typography>
            <ul>
                <li>
                    <Typography variant="body1">
                        You must provide accurate and truthful information about your vehicle
                    </Typography>
                </li>
                <li>
                    <Typography variant="body1">
                        All images must be current and represent the actual condition
                    </Typography>
                </li>
                <li>
                    <Typography variant="body1">
                        You must have legal ownership of the vehicle
                    </Typography>
                </li>
            </ul>
            
            <Typography variant="h5" gutterBottom sx={{ mt: 3 }}>
                3. Payment Terms
            </Typography>
            <ul>
                <li>
                    <Typography variant="body1">
                        All transactions are processed through Stripe
                    </Typography>
                </li>
                <li>
                    <Typography variant="body1">
                        Platform fees apply to successful sales
                    </Typography>
                </li>
                <li>
                    <Typography variant="body1">
                        Refunds are subject to our refund policy
                    </Typography>
                </li>
            </ul>
            
            <Typography variant="h5" gutterBottom sx={{ mt: 3 }}>
                4. User Responsibilities
            </Typography>
            <ul>
                <li>
                    <Typography variant="body1">
                        Sellers must accurately describe vehicle condition
                    </Typography>
                </li>
                <li>
                    <Typography variant="body1">
                        Buyers are responsible for vehicle inspection
                    </Typography>
                </li>
                <li>
                    <Typography variant="body1">
                        Both parties must complete transactions in good faith
                    </Typography>
                </li>
            </ul>
            
            {/* Add more sections as needed */}
            
            <Box sx={{ mt: 4, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">
                    Last updated: {new Date().toLocaleDateString()}
                </Typography>
            </Box>
        </Paper>
    </Container>
);
};

export default TermsAndConditions;