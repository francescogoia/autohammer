import React from 'react';
import { Box, Typography, TextField } from '@mui/material';

const BasicInformationSection = ({
  formData,
  formErrors,
  informationRef,
  onFormChange
}) => {
  
  return (
    <Box mb={3} p={2} border={1} borderRadius={2} borderColor="grey.300">
      <Typography variant="h6" mb={2}>Basic Information</Typography>
      
      <Box display="flex" alignItems="center" mb={2}>
        <Box width={200} mr={2} ref={informationRef}>
          <Typography variant="caption" fontWeight="bold">A short, catchy title for your listing.</Typography>
        </Box>
        <TextField
          name="title"
          label="Title *"
          value={formData.title}
          onChange={onFormChange}
          error={!!formErrors.title}
          helperText={formErrors.title}
          fullWidth
          sx={{ ml: 2 }}
        />
      </Box>
      
      <Box display="flex" alignItems="center" mb={2}>
        <Box width={200} mr={2}>
          <Typography variant="caption" fontWeight="bold">Describe your car in detail.</Typography>
        </Box>
        <TextField
          name="description"
          label="Description *"
          value={formData.description}
          onChange={onFormChange}
          multiline
          rows={3}
          error={!!formErrors.description}
          helperText={formErrors.description}
          fullWidth
          sx={{ ml: 2 }}
        />
      </Box>
    </Box>
  );
};

export default BasicInformationSection;