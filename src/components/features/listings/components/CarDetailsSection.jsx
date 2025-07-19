import React from 'react';
import { 
  Box, 
  Typography, 
  TextField, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  Autocomplete 
} from '@mui/material';
import { CAR_MAKES, POPULAR_MAKES } from '../../../../constants/carData';

const CarDetailsSection = ({
  formData,
  formErrors,
  validationErrors,
  optionsInput,
  issuesInput,
  detailRefTop,
  detailRefBottom,
  onFormChange,
  onMakeChange,
  onOptionsChange,
  onIssuesChange
}) => {
  
  const carMakes = [
    // Show popular makes first (already sorted in carData.js)
    ...POPULAR_MAKES,
    // Then a separator
    "──────────",
    // Then all other makes sorted alphabetically
    ...CAR_MAKES.filter(make => !POPULAR_MAKES.includes(make)).sort()
  ];

  return (
    <Box mb={3} p={2} border={1} borderRadius={2} borderColor="grey.300">
      <Typography variant="h5" mb={0}>Car Details</Typography>
      <Typography variant="h7" mb={4}>Add all facts and features of your car.</Typography>
      
      {/* Make */}
      <Box display="flex" alignItems="center" mb={2} ref={detailRefTop}>
        <Box width={200} mr={2}>
          <Typography variant="caption" fontWeight="bold">Make</Typography>
        </Box>
        <Autocomplete
          options={carMakes}
          value={formData.make}
          onChange={onMakeChange}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Make *"
              error={!!formErrors.make}
              helperText={formErrors.make}
            />
          )}
          renderOption={(props, option) => {
            // Render separator differently
            if (option === "──────────") {
              return (
                <Box
                  key={option}
                  sx={{
                    borderTop: 1,
                    borderColor: 'divider',
                    mx: 1,
                    mt: 1,
                    pointerEvents: 'none',
                    color: 'text.secondary',
                    fontSize: '0.75rem',
                    textAlign: 'center',
                    py: 0.5
                  }}
                >
                  All Makes
                </Box>
              );
            }

            // Highlight popular makes
            const isPopular = POPULAR_MAKES.includes(option);
            return (
              <Box
                component="li"
                {...props}
                key={option}
                sx={{
                  fontWeight: isPopular ? 'bold' : 'normal',
                  color: 'text.primary',
                }}
              >
                {option}
              </Box>
            );
          }}
          freeSolo
          filterOptions={(options, params) => {
            const inputValue = params.inputValue.toLowerCase();

            // If no input, show all options
            if (!inputValue) return options;

            // Filter options based on input
            const filtered = options.filter(option =>
              option !== "──────────" &&
              option.toLowerCase().includes(inputValue)
            );

            // Add custom option if no exact match and not "Other"
            const hasExactMatch = filtered.some(option =>
              option.toLowerCase() === inputValue
            );

            if (!hasExactMatch && inputValue !== 'other' && inputValue.length > 1) {
              filtered.push(`Add "${params.inputValue}"`);
            }

            return filtered;
          }}
          ListboxProps={{
            style: {
              maxHeight: 200,
              overflow: 'auto'
            }
          }}
          fullWidth
        />
      </Box>

      {/* Model */}
      <Box display="flex" alignItems="center" mb={2}>
        <Box width={200} mr={2}>
          <Typography variant="caption" fontWeight="bold">Model</Typography>
        </Box>
        <TextField
          name="model"
          label="Model *"
          value={formData.model}
          onChange={onFormChange}
          error={!!formErrors.model}
          helperText={formErrors.model}
          fullWidth
        />
      </Box>

      {/* Kilometers */}
      <Box display="flex" alignItems="flex-start" mb={2}>
        <Box width={200} mr={2}>
          <Typography variant="caption" fontWeight="bold">Current mileage on the odometer</Typography>
        </Box>
        <TextField
          name="kilometers"
          label="Kilometers *"
          type="text"
          value={formData.kilometers}
          onChange={onFormChange}
          error={!!formErrors.kilometers || !!validationErrors.kilometers}
          helperText={validationErrors.kilometers || formErrors.kilometers}
          fullWidth
        />
      </Box>

      {/* Model Year */}
      <Box display="flex" alignItems="flex-start" mb={2}>
        <Box width={200} mr={2}>
          <Typography variant="caption" fontWeight="bold">Year the vehicle was manufactured</Typography>
        </Box>
        <TextField
          name="modelyear"
          label="Model Year *"
          type="text"
          value={formData.modelyear}
          onChange={onFormChange}
          error={!!formErrors.modelyear || !!validationErrors.modelyear}
          helperText={validationErrors.modelyear || formErrors.modelyear}
          fullWidth
        />
      </Box>

      {/* Transmission */}
      <Box display="flex" alignItems="center" mb={2}>
        <Box width={200} mr={2}>
          <Typography variant="caption" fontWeight="bold">What kind of transmission does your car have?</Typography>
        </Box>
        <FormControl fullWidth>
          <InputLabel id="transmission-label">Transmission</InputLabel>
          <Select
            labelId="transmission-label"
            name="transmission"
            value={formData.transmission}
            label="Transmission"
            onChange={onFormChange}
          >
            <MenuItem value="manual">Manual</MenuItem>
            <MenuItem value="automatic">Automatic</MenuItem>
            <MenuItem value="other">Other</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Fuel Type */}
      <Box display="flex" alignItems="center" mb={2}>
        <Box width={200} mr={2}>
          <Typography variant="caption" fontWeight="bold">Fuel Type</Typography>
        </Box>
        <FormControl fullWidth>
          <InputLabel id="fueltype-label">Fuel Type</InputLabel>
          <Select
            labelId="fueltype-label"
            name="fueltype"
            value={formData.fueltype}
            label="Fuel Type"
            onChange={onFormChange}
          >
            <MenuItem value="petrol">Petrol</MenuItem>
            <MenuItem value="diesel">Diesel</MenuItem>
            <MenuItem value="electric">Electric</MenuItem>
            <MenuItem value="hybrid">Hybrid</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Power */}
      <Box display="flex" alignItems="flex-start" mb={2}>
        <Box width={200} mr={2}>
          <Typography variant="caption" fontWeight="bold">Engine power in horsepower</Typography>
        </Box>
        <TextField
          name="power"
          label="Power (in HP) *"
          type="text"
          value={formData.power}
          onChange={onFormChange}
          error={!!formErrors.power || !!validationErrors.power}
          helperText={validationErrors.power || formErrors.power}
          fullWidth
        />
      </Box>

      {/* Options */}
      <Box display="flex" alignItems="center" mb={2} ref={detailRefBottom}>
        <Box width={200}>
          <Typography variant="caption" mb={1}><b>Options</b></Typography> <br />
          <Typography variant="caption">Provide a list of options included in your car.</Typography>
        </Box>
        <TextField
          name="options"
          label="Options (comma seperated) *"
          value={optionsInput}
          onChange={onOptionsChange}
          multiline
          rows={3}
          error={!!formErrors.options}
          helperText={formErrors.options}
          fullWidth
          sx={{ ml: 2 }}
        />
      </Box>

      {/* Issues & Wear */}
      <Box display="flex" alignItems="center" mb={2}>
        <Box width={200}>
          <Typography variant="caption" mb={1}><b>Issues & Wear *</b></Typography> <br />
          <Typography variant="caption">Provide a list of any issues and wear known for this car.</Typography>
        </Box>
        <TextField
          name="issuesAndWear"
          label="Issues & Wear *"
          value={issuesInput}
          onChange={onIssuesChange}
          multiline
          rows={3}
          error={!!formErrors.issuesAndWear}
          helperText={formErrors.issuesAndWear}
          fullWidth
          sx={{ ml: 2 }}
        />
      </Box>
    </Box>
  );
};

export default CarDetailsSection;