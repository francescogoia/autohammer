import {AppBar, Toolbar, Button, Box, InputBase} from '@mui/material';
import {alpha} from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import AutoHammerIcon from '../../assets/autoHammerIcon.jsx';
import UserIcon from '../../assets/userIcon.jsx';
import {Link as RouterLink} from 'react-router-dom';

const Header = () => {
    return (
        <AppBar
            elevation={4}
            sx={{
                position: 'sticky',
                zIndex: 1100,
                bgcolor: 'background.main',
                color: 'text.secondary',
                mb: 2,
            }}
        >
            <Toolbar sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                {/* Left side: Logo and Auctions button*/}
                <Box sx={{display: 'flex', alignItems: 'center', gap: 2, flex: 1}}>
                    <Button 
                        component={RouterLink} 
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
                        <AutoHammerIcon sx={{width: 60, height:32, mr: 1.75}}/>
                        AutoHammer
                    </Button>
                    <Button 
                        component={RouterLink} 
                        to="/listings" 
                        color="inherit"
                        sx={{display: {xs: 'none', sm: 'inline-flex'}}}
                    >
                        Auctions
                    </Button>
                </Box>

                {/* Center: Search Bar */}
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                    }}
                >
                    <Box
                        sx={{
                            position: 'relative',
                            borderRadius: 1,
                            bgcolor: 'search.background',
                            '&:hover': {
                                bgcolor: (theme) => alpha(theme.palette.search.background, 0.8),
                            },
                            width: {md: 350, lg: 400},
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
                                width: '100%',
                                '& .MuiInputBase-input': {
                                    padding: theme.spacing(1, 1, 1, 0),
                                    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
                                    transition: theme.transitions.create('width'),
                                    width: '100%',
                                    color: 'search.text',
                                },
                            })}
                        />
                    </Box>
                </Box>

                {/* Right side: FAQ, Sell, Login, User */}
                <Box sx={{display: 'flex', alignItems: 'center', gap: 1, flex: 1, justifyContent: 'flex-end'}}>
                    <Button 
                        component={RouterLink} 
                        to="/faq" 
                        color="inherit"
                        sx={{display: {md: 'inline-flex'}}}
                    >
                        FAQ
                    </Button>
                    <Button 
                        component={RouterLink} 
                        to="/sell" 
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
                        component={RouterLink} 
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

                    <Button component={RouterLink} to="/user-info" aria-label="User profile"
                        sx={{
                            bgcolor: 'background.paper',
                            minWidth: 'auto',
                            borderRadius: 1,
                            '&:hover': {
                                bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),
                            },
                        }}
                    >
                        <UserIcon sx={{width: 38, height: 48}}/>
                    </Button>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Header;