import React from 'react';
import { Box, Typography, TextField, Button, Alert } from '@mui/material';

const MaintenanceHistorySection = ({
  maintenanceHistory,
  formErrors,
  onMaintenanceChange,
  onAddMaintenanceEntry,
  onRemoveMaintenanceEntry
}) => {
  
  return (
    <Box mb={3}>
      <Box fullWidth display="flex" flexDirection="column" mb={2}>
        <Typography variant="subtitle2"><b>Maintenance History Entry</b><br/></Typography>
        <Typography variant="caption">Add a date and description of the maintenance work done on your car.</Typography>
      </Box>
      
      {maintenanceHistory.map((entry, idx) => (
        <Box display="flex" alignItems="center" mb={2} gap={2} key={idx} width={900} minWidth={900} maxWidth={900}>
          <TextField
            label="Date"
            type="date"
            required
            value={entry.date}
            onChange={e => onMaintenanceChange(idx, 'date', e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ ml: 2, width: 190 }}
          />
          <TextField
            label="Description"
            required
            value={entry.description}
            onChange={e => onMaintenanceChange(idx, 'description', e.target.value)}
            sx={{ ml: 2, width: 210 }}
          />
          <Button 
            variant="contained" 
            color="company"
            sx={{
              mb: 3, 
              py: 1, 
              fontWeight: 'bold', 
              color: '#fff'
            }} 
            onClick={() => onRemoveMaintenanceEntry(idx)}
          >
            Remove
          </Button>
        </Box>
      ))}
      
      {/* Show error message above the Add button if there are maintenance validation errors */}
      {formErrors.maintenanceHistory && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formErrors.maintenanceHistory}
        </Alert>
      )}
      
      <Button
        color="company"
        variant="contained"
        sx={{
          mb: 3, 
          py: 1, 
          fontWeight: 'bold', 
          color: '#fff'
        }}
        onClick={onAddMaintenanceEntry}
        disabled={maintenanceHistory.length >= 12}
      >
        Add Maintenance Entry
      </Button>
    </Box>
  );
};

export default MaintenanceHistorySection;