import {Box, Typography, Button, Link} from '@mui/material';
import AutoHammerIcon from '../../assets/autoHammerIcon.jsx';
import AdminLogo from '../../assets/adminLogo.jsx';
import {alpha} from '@mui/material/styles';
import {Link as RouterLink} from 'react-router-dom';

const Footer = () => {
    const user = (() => {
        try {
            const stored = localStorage.getItem('user');
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    })();
    const isAdmin = user && user.isAdmin ? user.isAdmin : false; // Check if user is admin  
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
                    flexWrap: 'nowrap', // NO Wrapping
                    
                    width: '100%',
                    overflowX: 'auto',// Allow horizontal scrolling
                    gap: 4,
                }}
            >
                {/* Column 0: Logo */}
                <Box>
                    <Button
                        component={RouterLink}
                        to="/"
                        sx={{
                        display: 'flex',
                        color: isAdmin ? 'blue': 'company.main',
                        textTransform: 'none',
                        fontWeight: 'bold',
                        fontSize: { xs: 18, sm: 24 },
                        '&:hover': {
                            bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),
                        },
                        }}
                    >
                        {isAdmin ? (
                        <AdminLogo sx={{ width: 60, height: 35, mr: 1.75 }} />
                        ) : (<AutoHammerIcon sx={{ width: 70, height: 40, mr: 1.75 }} />
                            )     
                        }
                        AutoHammer
                    </Button>
                </Box>
                {/* Column 1: Platform Info */}
                <Box>
                    <Typography variant="subtitle1" sx={{fontWeight: 'bold', mb: 1}}>
                        About the platform
                    </Typography>
                    <Link component={RouterLink} to="/faq" underline="hover" color="inherit">FAQ</Link><br/>
                    <Link component={RouterLink} to="/Imprint" underline="hover" color="inherit">Imprint</Link>
                </Box>

                {/* Column 2: General Info */}
                <Box>
                    <Typography variant="subtitle1" sx={{fontWeight: 'bold', mb: 1}}>
                        Information
                    </Typography>
                    <Link component={RouterLink} to="/PictureGuide" underline="hover" color="inherit">Picture Guide</Link><br/>
                    <Link component={RouterLink} to="/AuctionSettings" underline="hover" color="inherit">Auction Settings</Link>
                </Box>

                {/* Column 3: Account Info */}
                <Box>
                    <Typography variant="subtitle1" sx={{fontWeight: 'bold', mb: 1}}>
                        Account
                    </Typography>
                    <Link component={RouterLink} to="/user-info" underline="hover" color="inherit">My Account</Link><br/>
                    <Link component={RouterLink} to="/stripe-connect" underline="hover" color="inherit">My Payment Info</Link>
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