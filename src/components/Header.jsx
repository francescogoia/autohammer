import { AppBar, Toolbar, Button, Box, InputBase } from '@mui/material';
import { styled, alpha } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import AutoHammerIcon from '../assets/autoHammerIcon';
import UserIcon from '../assets/userIcon';

// Styled InputBase for the search input
const StyledInputBase = styled(InputBase)(({ theme }) => ({
    '& .MuiInputBase-input': {
        padding: theme.spacing(1, 1, 1, 0),
        // vertical padding + font size from searchIcon
        paddingLeft: `calc(1em + ${theme.spacing(4)})`,
        transition: theme.transitions.create('width'),
        width: '100%',
        [theme.breakpoints.up('md')]: {
            width: '20ch',
        },
    },
}));

const Search = styled('div')(({ theme }) => ({
    position: 'relative',
    borderRadius: theme.shape.borderRadius,
    // update
    marginLeft: 0,
    //width: '100%',
    [theme.breakpoints.up('sm')]: {
        marginLeft: theme.spacing(1),
        width: 'auto',
    },
    backgroundColor: theme.palette.search.background,
    '&:hover': {
        backgroundColor: alpha(theme.palette.search.background, 0.8),
    },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
    padding: theme.spacing(0, 2),
    height: '100%',
    position: 'absolute',
    pointerEvents: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
}));

const Header = () => {
    return (
        <AppBar
            elevation={4}
            sx={{
                position: 'sticky',
                top: '16px',
                zIndex: 1100,
                bgcolor: 'background.main',
                color: 'text.secondary',
            }}
        >
            <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
                
                <Button
                        sx={{
                            bgcolor: '#fff',
                            color: 'company.main',
                            textTransform: 'none',
                            fontWeight: 'bold',
                            
                            fontSize: 24,
                            '&:hover': {
                                bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),
                            },
                        }}
                    >
                        <AutoHammerIcon sx={{ fontSize: 32, mr: 1.75 }} />
                        AutoHammer
                    </Button>
                <Button color="inherit">Auctions</Button>
                <Search>
                    <SearchIconWrapper>
                        <SearchIcon sx={{ color: 'search.text' }} />
                    </SearchIconWrapper>
                    <StyledInputBase
                        placeholder="Search…"
                        inputProps={{ 'aria-label': 'search' }}
                        sx={{
                            color: 'search.text',
                            '& .MuiInputBase-input': { color: 'search.text' },
                        }}
                    />
                </Search>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    
                    <Button color="inherit">FAQ</Button>
                    <Button
                        sx={{
                            bgcolor: 'company.main',
                            color: '#ffffff',
                            ml: 1,
                            '&:hover': {
                                bgcolor: (theme) => alpha(theme.palette.company.main, 0.85),
                            },
                        }}
                    >
                        Sell your car
                    </Button>
                    <Button sx={{
                            bgcolor: '#000',
                            color: '#ffffff',
                            ml: 1,
                            '&:hover': {
                                bgcolor: alpha('#000', 0.85),
                            },
                        }}>Login</Button>

                    <Button
                        sx={{
                            bgcolor: '#fff',
                            p: 1,
                            minWidth: 'auto',
                            ml: 1,
                            '&:hover': {
                            bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),
                            },
                        }}
                        >
                            <UserIcon sx={{ width: 40, height: 40 }} />
                        </Button>
   
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Header;

// Material UI’s Button component uppercases text by default