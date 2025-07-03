import { Box, Typography, Divider } from '@mui/material';

export default function Imprint() {
  return (
    <Box sx={{ maxWidth: 800, margin: 'auto', padding: 4, bgcolor: '#fff', mt: 6 }}>
      <Typography variant="h4" fontWeight={700} color="company.main" gutterBottom>
        Imprint
      </Typography>

      <Divider sx={{ my: 2 }} />

      <Typography variant="h6" fontWeight={600} gutterBottom>
        Company Information
      </Typography>
      <Typography>
        AutoHammer GmbH<br />
        Musterstraße 1<br />
        12345 Musterstadt<br />
        Germany
      </Typography>

      <Box mt={3}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Contact
        </Typography>
        <Typography>
          Phone: +49 123 456789<br />
          Email: info@autohammer.de
        </Typography>
      </Box>

      <Box mt={3}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Legal Representatives
        </Typography>
        <Typography>
          CEO: Max Mustermann
        </Typography>
      </Box>

      <Box mt={3}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Register Information
        </Typography>
        <Typography>
          Commercial Register: Amtsgericht Musterstadt<br />
          Registration Number: HRB 123456<br />
          VAT ID: DE123456789
        </Typography>
      </Box>

      <Box mt={3}>
        <Typography variant="body2" color="text.secondary">
          This website is operated in accordance with §5 TMG (Germany).
        </Typography>
      </Box>
    </Box>
  );
}
