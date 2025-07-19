import { AppBar, Toolbar, Button, Box, InputBase } from '@mui/material';
import { alpha } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import AutoHammerIcon from '../../assets/autoHammerIcon.jsx';
import UserIcon from '../../assets/userIcon.jsx';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../features/user/AuthContext'; 
import AdminLogo from '../../assets/adminLogo.jsx';
import { useState } from 'react';

const Header = () => {
  const { isAuthenticated,loading } = useAuth(); 
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Check if we're on the listings page
  const isListingsPage = location.pathname === '/listings';
  
  //error safe function as user can be null
  const user = (() => {
  try {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
})(); 
  const isAdmin = user && user.isAdmin ? user.isAdmin : false; // Check if user is admin  
  
  // Handle search form submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/listings?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Handle search icon click
  const handleSearchIconClick = () => {
    if (searchQuery.trim()) {
      navigate(`/listings?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  if (loading) return null;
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
      <Toolbar sx={{ display: 'flex', justifyContent: isListingsPage ? 'space-between' : 'space-between', alignItems: 'center' }}>
        {/* Left side */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
          <Button
            component={RouterLink}
            to="/"
            sx={{
              display: 'flex',
              bgcolor: 'background.paper',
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
          <Button
            component={RouterLink}
            to="/listings"
            color="inherit"
            sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
          >
            Auctions
          </Button>
        </Box>

        {/* Center: Search - only show if not on listings page */}
        {!isListingsPage && (
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Box
              component="form"
              onSubmit={handleSearchSubmit}
              sx={{
                position: 'relative',
                borderRadius: 1,
                bgcolor: 'search.background',
                '&:hover': {
                  bgcolor: (theme) => alpha(theme.palette.search.background, 0.8),
                },
                width: { md: 350, lg: 400 },
              }}
            >
              <Box
                sx={{
                  padding: (theme) => theme.spacing(0, 2),
                  height: '100%',
                  position: 'absolute',
                  pointerEvents: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
                onClick={handleSearchIconClick}
              >
                <SearchIcon sx={{ color: 'search.text' }} />
              </Box>
              <InputBase
                placeholder="Search cars, models, makes..."
                inputProps={{ 'aria-label': 'search' }}
                value={searchQuery}
                onChange={handleSearchChange}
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
        )}

        {/* Right side: FAQ, Sell, Login/User */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, justifyContent: 'flex-end' }}>
          <Button
            component={RouterLink}
            to="/faq"
            color="inherit"
            sx={{ display: { md: 'inline-flex' } }}
          >
            FAQ
          </Button>
          <Button
            component={RouterLink}
            to={isAdmin ? "/review-listings" : (isAuthenticated ? "/sell" : "/login?redirect=sell")}
            sx={{
              whiteSpace: 'nowrap',
              minWidth: 0,
              maxWidth: '100%',
              bgcolor: isAdmin ? 'blue' : 'company.main',
              color: isAdmin ? 'white !important' : 'common.white',
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              px: { xs: 1, sm: 2 },
              '&:hover': !isAdmin
                ? { bgcolor: (theme) => alpha(theme.palette.company.main, 0.85) }
                : { bgcolor: 'blue', opacity: 0.85 },
            }}
          >
              {isAdmin ? 'Admin Backend' : 'Sell your car'}
          </Button>
          {!isAuthenticated && (
            <Button
              component={RouterLink}
              to="/login"
              variant="contained"
              sx={{
                bgcolor: 'text.primary',
                color: 'common.white',
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                px: { xs: 1, sm: 2 },
                '&:hover': {
                  bgcolor: (theme) => alpha(theme.palette.text.primary, 0.85),
                },
              }}
            >
              Login
            </Button>
          )}

          {isAuthenticated && (
            <Button
              component={RouterLink}
              to="/user-info"
              aria-label="User profile"
              sx={{
                bgcolor: 'background.paper',
                minWidth: 'auto',
                borderRadius: 1,
                '&:hover': {
                  bgcolor: (theme) => alpha(theme.palette.background.secondary, 0.85),
                },
              }}
            >
              <UserIcon sx={{ width: 38, height: 48 }} />
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
