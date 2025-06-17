import {Box, Typography, Link, Button} from '@mui/material';
import AutoHammerIcon from '../../assets/autoHammerIcon.jsx';

const Footer = () => {
    return (
        <Box
            component="footer"
            sx={{
                bgcolor: 'background.secondary',
                color: 'text.secondary',
                px: 4,
                py: 3,
                mt: 'auto',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 4,
                }}
            >
                <Box>
                    <Button
                        sx={{
                            bgcolor: 'transparent',
                            color: 'company.main',
                            textTransform: 'none',
                            fontWeight: 'bold',

                            fontSize: 24,
                            '&:hover': {
                                bgcolor: "transparent",
                            },

                        }}
                    >
                        <AutoHammerIcon sx={{width: 60, heigth: 32, mr: 1.75}}/>
                        AutoHammer
                    </Button>
                </Box>
                {/* Column 1: Platform Info */}
                <Box>
                    <Typography variant="subtitle1" sx={{fontWeight: 'bold', mb: 1}}>
                        About the platform
                    </Typography>
                    <Link href="#" underline="hover" color="inherit">FAQ</Link><br/>
                    <Link href="#" underline="hover" color="inherit">Imprint</Link>
                </Box>

                {/* Column 2: General Info */}
                <Box>
                    <Typography variant="subtitle1" sx={{fontWeight: 'bold', mb: 1}}>
                        Information
                    </Typography>
                    <Link href="#" underline="hover" color="inherit">Picture Guide</Link><br/>
                    <Link href="#" underline="hover" color="inherit">Auction Settings</Link>
                </Box>

                {/* Column 3: Account Info */}
                <Box>
                    <Typography variant="subtitle1" sx={{fontWeight: 'bold', mb: 1}}>
                        Account
                    </Typography>
                    <Link href="#" underline="hover" color="inherit">My Account</Link><br/>
                    <Link href="#" underline="hover" color="inherit">My Payment Info</Link>
                </Box>
            </Box>

            {/* Bottom Line */}
            <Typography variant="body2" sx={{textAlign: 'center', mt: 4}}>
                © {new Date().getFullYear()} AutoHammer. All rights reserved.
            </Typography>
        </Box>
    );
};

export default Footer;