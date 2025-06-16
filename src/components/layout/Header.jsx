import {AppBar, Toolbar, Button, Box, InputBase} from '@mui/material';
import {alpha} from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import AutoHammerIcon from '../../assets/autoHammerIcon.jsx';
import UserIcon from '../../assets/userIcon.jsx';
import {Link} from 'react-router-dom';

const Header = () => {
    return (
        <AppBar
            elevation={4}
            sx={{
                position: 'sticky',
                zIndex: 1100,
                bgcolor: 'background.main',
                color: 'text.secondary',
            }}
        >
            <Toolbar sx={{display: 'flex', justifyContent: 'space-between'}}>
                <Button 
                    component={Link} 
                    to="/"
                    sx={{
                        bgcolor: 'background.paper',
                        color: 'company.main',
                        textTransform: 'none',
                        fontWeight: 'bold',
                        fontSize: {xs: 18, sm: 24},
                        '&:hover': {
                            bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),
                        },
                    }}
                >
                    <AutoHammerIcon sx={{fontSize: 32, mr: 1.75}}/>
                    AutoHammer
                </Button>
                <Button 
                    component={Link} 
                    to="/listings" 
                    color="inherit"
                    sx={{display: {xs: 'none', sm: 'inline-flex'}}}
                >
                    Auctions
                </Button>
                <Box
                    sx={{
                        position: 'relative',
                        borderRadius: 1,
                        bgcolor: 'search.background',
                        '&:hover': {
                            bgcolor: (theme) => alpha(theme.palette.search.background, 0.8),
                        },
                        marginLeft: {xs: 0, sm: 1},
                        width: {xs: '100%', sm: 'auto'},
                        display: {xs: 'none', md: 'block'},
                    }}
                >
                    <Box
                        sx={{
                            padding: (theme) => theme.spacing(0, 2),
                            height: '100%',
                            position: 'absolute',
                            pointerEvents: 'none',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <SearchIcon sx={{color: 'search.text'}}/>
                    </Box>
                    <InputBase
                        placeholder="Search…"
                        inputProps={{'aria-label': 'search'}}
                        sx={(theme) => ({
                            color: 'search.text',
                            '& .MuiInputBase-input': {
                                padding: theme.spacing(1, 1, 1, 0),
                                paddingLeft: `calc(1em + ${theme.spacing(4)})`,
                                transition: theme.transitions.create('width'),
                                width: '100%',
                                color: 'search.text',
                                [theme.breakpoints.up('md')]: {
                                    width: '20ch',
                                },
                            },
                        })}
                    />
                </Box>
                <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                    <Button 
                        component={Link} 
                        to="/faq" 
                        color="inherit"
                        sx={{display: {xs: 'none', md: 'inline-flex'}}}
                    >
                        FAQ
                    </Button>
                    <Button 
                        component={Link} 
                        to="/sell" 
                        variant="contained"
                        sx={{
                            bgcolor: 'company.main',
                            color: 'common.white',
                            fontSize: {xs: '0.75rem', sm: '0.875rem'},
                            px: {xs: 1, sm: 2},
                            '&:hover': {
                                bgcolor: (theme) => alpha(theme.palette.company.main, 0.85),
                            },
                        }}
                    >
                        Sell your car
                    </Button>

                    <Button 
                        component={Link} 
                        to="/login" 
                        variant="contained"
                        sx={{
                            bgcolor: 'text.primary',
                            color: 'common.white',
                            fontSize: {xs: '0.75rem', sm: '0.875rem'},
                            px: {xs: 1, sm: 2},
                            '&:hover': {
                                bgcolor: (theme) => alpha(theme.palette.text.primary, 0.85),
                            },
                        }}
                    >
                        Login
                    </Button>

                    <Button
                        component={Link}
                        to="/user-info"
                        aria-label="User profile"
                        sx={{
                            bgcolor: 'background.paper',
                            p: 1,
                            minWidth: 'auto',
                            borderRadius: 1,
                            '&:hover': {
                                bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),
                            },
                        }}
                    >
                        <UserIcon sx={{width: {xs: 32, sm: 40}, height: {xs: 32, sm: 40}}}/>
                    </Button>

                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Header;

// Material UI’s Button component uppercases text by default