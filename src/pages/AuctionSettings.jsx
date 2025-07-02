import { Box, Typography, Divider } from '@mui/material';

export default function AuctionSettings() {
  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', mt: 6, p: 4, backgroundColor: '#fff' }}>
      {/* Page Title */}
      <Typography variant="h4" fontWeight={700} mb={2}>
        Auction Settings
      </Typography>

      {/* Introduction */}
      <Typography variant="body1" mb={4}>
        This page explains how the auction for your listing is configured. Once your listing is submitted, these values cannot be changed.
      </Typography>

      <Divider sx={{ my: 3 }} />

      {/* English Auction Explanation */}
      <Typography variant="h6" fontWeight={600} gutterBottom>
        Auction Type
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Your listing uses an English auction. This means the bidding starts low and increases as buyers place higher bids. The highest bidder at the end of the auction wins the vehicle.
      </Typography>

      <Divider sx={{ my: 3 }} />

      {/* Threshold */}
      <Typography variant="h6" fontWeight={600} gutterBottom>
        Threshold
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        The threshold is the minimum price your vehicle must reach during the auction. If no bids meet or exceed this amount, the car will not be sold. The threshold is defined when you create the listing.
      </Typography>

      <Divider sx={{ my: 3 }} />

      {/* End Date / Start Date Logic */}
      <Typography variant="h6" fontWeight={600} gutterBottom>
        Auction Duration
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        The auction starts automatically 7 days before the selected end date. During this period, potential buyers can place bids. Once the auction ends, the highest valid bid determines the result.
      </Typography>

      <Divider sx={{ my: 3 }} />

      {/* Final Note */}
      <Typography variant="body2" color="text.secondary">
        These settings are based on your initial configuration. No changes can be made after submission.
      </Typography>
    </Box>
  );
}
