import { AppBar, Toolbar, Typography, Button, Box, InputBase } from '@mui/material';
import { styled, alpha } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';

// Styled InputBase for the search input
const StyledInputBase = styled(InputBase)(({ theme }) => ({
    color: 'inherit',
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
    backgroundColor: alpha(theme.palette.common.white, 0.15),
    '&:hover': {
        backgroundColor: alpha(theme.palette.common.white, 0.25),
    },
    marginLeft: 0,
    //width: '100%',
    [theme.breakpoints.up('sm')]: {
        marginLeft: theme.spacing(1),
        width: 'auto',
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
        // box to make the header sticky and leave space for the app bar
        
        
        <AppBar elevation={4} sx={{ position: 'sticky', top: '16px', zIndex: 1100 }}>
            <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
                
                <Typography variant="h6" 
                // insert link for landing page
                >
                    
                    AutoHammer
                </Typography>
                <Search>
                        <SearchIconWrapper>
                            <SearchIcon />
                        </SearchIconWrapper>
                        <StyledInputBase
                            placeholder="Search…"
                            inputProps={{ 'aria-label': 'search' }}
                        />
                    </Search>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Button color="inherit">Auction</Button>
                    <Button color="inherit">FAQ</Button>
                    <Button color="inherit">Sell your car</Button>
                    <Button color="inherit">Login</Button>
                    
                </Box>
            </Toolbar>
        </AppBar>

    );
};

export default Header;
