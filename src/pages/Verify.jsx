import { Box, Typography, Divider, List, ListItem, ListItemText, Link } from '@mui/material';

export default function AccountVerificationInfo() {
  return (
    <Box sx={{ maxWidth: 1000, margin: 'auto', p: 4, backgroundColor: '#fff', mt: 4 }}>
      <Typography variant="h4" fontWeight={700} color="company.main" gutterBottom>
        Get Verified on AutoHammer
      </Typography>

      <Typography sx={{ mt: 1, fontSize: 17 }}>
        Stand out and earn trust - sellers on AutoHammer can verify their identity to gain a verified badge, improve visibility and trustworthiness. 
        
      </Typography>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" fontWeight={600} sx={{ fontSize: 18 }}>
        How to Get Verified
      </Typography>
      <Typography sx={{ mt: 1, mb: 2, fontSize: 16 }}>
        To begin the verification process, please send an email to <Link href="mailto:verify@autohammer.com">verify@autohammer.com</Link> with the subject <strong>“Account Verification”</strong> and include the following:
      </Typography>

      <List dense>
        {[
          "1. A valid government-issued ID (passport, driver's license, or national ID)",
          "2. A selfie holding the same ID for identity confirmation",
          "3. A proof of address (utility bill, registration document, or similar)",
          "4. Optional: Business license if selling as a dealer"
        ].map((item, i) => (
          <ListItem key={i}><ListItemText primary={item} sx={{ fontSize: 16 }} /></ListItem>
        ))}
      </List>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" fontWeight={600} sx={{ fontSize: 18 }}>
        What Happens Next?
      </Typography>
      <List dense>
        {[
          "• Our team will review your documents within 48 hours (working days).",
          "• You will receive an email confirmation once your account is verified.",
          "• Once verified, you’ll be able to publish and manage listings freely."
        ].map((item, i) => (
          <ListItem key={i}><ListItemText primary={item} sx={{ fontSize: 16 }} /></ListItem>
        ))}
      </List>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" fontWeight={600} sx={{ fontSize: 18 }}>
        Tips for a Smooth Verification
      </Typography>
      <List dense>
        {[
          "✔ Make sure your ID is not expired and clearly visible",
          "✔ Send all files as JPG, PNG, or PDF",
          "✔ Use the same email as your AutoHammer account"
        ].map((item, i) => (
          <ListItem key={i}><ListItemText primary={item} sx={{ fontSize: 16 }} /></ListItem>
        ))}
      </List>

      <Divider sx={{ my: 3 }} />

      <Typography sx={{ fontSize: 16 }}>
        If you have any questions, feel free to contact us at <Link href="mailto:support@autohammer.com">support@autohammer.com</Link>.
      </Typography>
    </Box>
  );
}
