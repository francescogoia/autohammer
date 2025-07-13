import React from 'react';
import { Box, Typography, Paper, Avatar } from '@mui/material';
import { LocationOn, Verified, Star } from '@mui/icons-material';

const SellerInfoCard = ({ seller, listing, placeholderProfile }) => {
    return (
        <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Seller Information
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar
                    src={seller.profilePicture || placeholderProfile}
                    alt={seller.username || 'Seller'}
                    sx={{ width: 64, height: 64, border: '2px solid company.main', flexShrink: 0 }}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography 
                        variant="subtitle1" 
                        sx={{ 
                            fontWeight: 600,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                        }}
                        title={seller.username || 'Unknown Seller'}
                    >
                        {seller.username || 'Unknown Seller'}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5, minWidth: 0 }}>
                        <LocationOn sx={{ fontSize: 16, color: 'text.secondary', flexShrink: 0 }} />
                        <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                            }}
                            title={listing.location && typeof listing.location === "object"
                                ? [listing.location.postalCode, listing.location.city, listing.location.country].filter(Boolean).join(", ")
                                : listing.location || "N/A"}
                        >
                            {listing.location && typeof listing.location === "object"
                                ? [listing.location.postalCode, listing.location.city, listing.location.country].filter(Boolean).join(", ")
                                : listing.location || "N/A"}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5, minWidth: 0 }}>
                        <Verified sx={{ 
                            fontSize: 16, 
                            color: seller?.verified ? 'success.main' : 'text.secondary',
                            flexShrink: 0
                        }} />
                        <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            {seller?.verified ? 'Verified' : 'Not verified'}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
                        <Star sx={{ fontSize: 16, color: 'warning.main', flexShrink: 0 }} />
                        <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            {listing.seller?.rating ? `${listing.seller.rating}/5` : 'No rating'}
                        </Typography>
                    </Box>
                </Box>
            </Box>
        </Paper>
    );
};

export default SellerInfoCard;