import React from 'react';
import { Box, Typography, TextField } from '@mui/material';

const AuctionDetailsSection = ({
  formData,
  formErrors,
  validationErrors,
  auctionRef,
  onFormChange
}) => {
  
  return (
    <Box mb={3} p={2} border={1} borderRadius={2} borderColor="grey.300">
      <Typography variant="h5" mb={1}>Auction Details</Typography>
      <Typography variant="h7" mb={1}>Configure your English Auction</Typography>
      
      <Box display="flex" alignItems="flex-start" mb={2} mt={2} ref={auctionRef}>
        <Box width={200} mr={2} pt={2}>
          <Typography variant="caption" fontWeight="bold">Minimum acceptable bid amount</Typography>
        </Box>
        <TextField
          name="thresholdPrice"
          label="Threshold Price *"
          type="text"
          value={formData.thresholdPrice}
          onChange={onFormChange}
          error={!!formErrors.thresholdPrice || !!validationErrors.thresholdPrice}
          helperText={validationErrors.thresholdPrice || formErrors.thresholdPrice}
          fullWidth
        />
      </Box>
      
      <Box display="flex" alignItems="flex-start" mb={2}>
        <Box width={200} mr={2} pt={2}>
          <Typography variant="caption" fontWeight="bold">When your auction should end</Typography>
        </Box>
        <TextField
          name="endDate"
          label="End Date *"
          type="datetime-local"
          value={formData.endDate}
          onChange={onFormChange}
          error={!!formErrors.endDate}
          helperText={formErrors.endDate}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />
      </Box>
    </Box>
  );
};

export default AuctionDetailsSection;