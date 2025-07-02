import { Box, Typography, Divider, List, ListItem, ListItemText } from '@mui/material';

export default function PictureGuide() {
  return (
    <Box sx={{ maxWidth: 900, margin: 'auto', p: 4, backgroundColor: '#fff', mt: 6 }}>
      <Typography variant="h4" fontWeight={700} color="company.main" gutterBottom>
        AutoHammer Picture Guide
      </Typography>

      <Typography sx={{ mt: 2, mb: 2 }}>
        To ensure your listing meets the quality standards required on AutoHammer, it is important to take clear and complete images of your vehicle.
        Buyers rely on photos to assess the condition and value of your car. Poor or incomplete images may lead to rejection of your listing.
      </Typography>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" fontWeight={600}>Exterior (Min. 10 photos)</Typography>
      <List dense>
        <ListItem><ListItemText primary="Front view (centered)" /></ListItem>
        <ListItem><ListItemText primary="Rear view (centered)" /></ListItem>
        <ListItem><ListItemText primary="Side view - left" /></ListItem>
        <ListItem><ListItemText primary="Side view - right" /></ListItem>
        <ListItem><ListItemText primary="45° angle front-left" /></ListItem>
        <ListItem><ListItemText primary="45° angle rear-right" /></ListItem>
        <ListItem><ListItemText primary="Wheels & rims (close-ups)" /></ListItem>
        <ListItem><ListItemText primary="Roof & hood (close-ups for scratches, dents)" /></ListItem>
        <ListItem><ListItemText primary="Lights, grille, badges (details)" /></ListItem>
        <ListItem><ListItemText primary="Optional: undercarriage / exhaust pipe" /></ListItem>
      </List>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" fontWeight={600}>Interior (Min. 10 photos)</Typography>
      <List dense>
        <ListItem><ListItemText primary="Front seats (driver & passenger)" /></ListItem>
        <ListItem><ListItemText primary="Rear seats" /></ListItem>
        <ListItem><ListItemText primary="Dashboard incl. speedometer" /></ListItem>
        <ListItem><ListItemText primary="Steering wheel (close-up)" /></ListItem>
        <ListItem><ListItemText primary="Gear shift / center console" /></ListItem>
        <ListItem><ListItemText primary="Infotainment / screen (powered on if possible)" /></ListItem>
        <ListItem><ListItemText primary="Trunk/cargo area" /></ListItem>
        <ListItem><ListItemText primary="Pedals, floor mats" /></ListItem>
        <ListItem><ListItemText primary="Ceiling / sunroof" /></ListItem>
        <ListItem><ListItemText primary="Key(s) and documents inside" /></ListItem>
      </List>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" fontWeight={600}>Service Documents (Min. 2 photos)</Typography>
      <Typography sx={{ mb: 1 }}>
        Upload service records, inspection reports, registration papers, or any official documentation that proves the vehicle's maintenance history.
      </Typography>
      <List dense>
        <ListItem><ListItemText primary="Service booklet (first and last page)" /></ListItem>
        <ListItem><ListItemText primary="Recent invoices or inspection reports" /></ListItem>
      </List>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" fontWeight={600}>Mechanical (Optional)</Typography>
      <Typography>
        If possible, include pictures of the engine bay, oil condition, or underbody. These images can improve trust with technical buyers.
      </Typography>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" fontWeight={600}>Other / Optional</Typography>
      <Typography>
        Feel free to upload anything else that gives your listing more transparency — e.g., extra keys, tires, damage details, or aftermarket upgrades.
      </Typography>

      <Divider sx={{ my: 3 }} />

      
    </Box>
  );
}
