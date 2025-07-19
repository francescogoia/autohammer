import React from 'react';
import { 
  Box, 
  Button, 
  FormControl, 
  FormControlLabel, 
  Checkbox, 
  FormHelperText, 
  Link, 
  Typography,
  Alert
} from '@mui/material';
import { alpha } from '@mui/material/styles';

const SubmitSection = ({
  checked,
  checkboxError,
  isValidated,
  hasValidationErrors,
  message,
  formErrors,
  onCheckboxChange,
  onSubmit,
  stripeOnboardingComplete
}) => {
  
  return (
    <>
      <Box display="flex" mt={2} mb={3} p={2} border={1} borderRadius={2} borderColor="grey.300">
        <Box mt={2} flex="1" alignItems="center" textAlign="left" mb={2}>
          <FormControl error={!!checkboxError}>
            <FormControlLabel
              control={<Checkbox checked={checked} onChange={onCheckboxChange} />}
              label={
                <span>
                  I agree to the{' '}
                  <Link href="/terms-and-conditions" target="_blank" rel="noopener">
                    terms and conditions
                  </Link>
                </span>
              }
            />
            {checkboxError && (
              <FormHelperText>{checkboxError}</FormHelperText>
            )}
          </FormControl>
        </Box>
        <Box flex="" alignItems="right" textAlign="right" mb={2}>
          <Button
            type="submit"
            variant="contained"
            disabled={hasValidationErrors()}
            onClick={onSubmit}
            sx={{
              mt: 2, 
              mb: 1, 
              py: 1.5, 
              fontWeight: 'bold', 
              color: '#fff',
              bgcolor: isValidated ? 'success.main' : 'error.main',
              '&:hover': { 
                bgcolor: isValidated ? 
                  (theme) => alpha(theme.palette.success.main, 0.85) : 
                  (theme) => alpha(theme.palette.error.main, 0.85)
              },
              '&:disabled': {
                bgcolor: 'grey.400',
                color: 'grey.600',
                cursor: 'not-allowed'
              },
            }}
          >
            {isValidated ? 'Submit Listing' : 'Check Listing'}
          </Button>
        </Box>
      </Box>
      
      {(Object.values(formErrors).some(Boolean) || hasValidationErrors()) && (
        <Typography color="error" sx={{ mt: 2 }}>
          Please correct the highlighted errors above.
        </Typography>
      )}
      
      {hasValidationErrors() && (
        <Typography color="warning.main" sx={{ mt: 1, fontSize: '0.875rem' }}>
          Submit button disabled: Please enter valid whole numbers only (no decimals, symbols, or letters).
        </Typography>
      )}
      
      {!stripeOnboardingComplete && (
        <Alert severity="warning" sx={{ mt: 2, mb: 3 }}>
          <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
            <strong>Stripe Setup Required:</strong> Complete your Stripe onboarding to enable listing approval and payment processing.
          </Typography>
        </Alert>
      )}
      
      {message && (
        <Typography mb={5}>
          <Alert severity={message.startsWith('Error') ? 'error' : 'success'}>
            {message}
          </Alert>
        </Typography>
      )}
    </>
  );
};

export default SubmitSection;