import { Box, List, ListItemButton, ListItemIcon, ListItemText, Chip } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import HistoryIcon from '@mui/icons-material/History';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PaymentIcon from '@mui/icons-material/Payment';
import RejectedIcon from '@mui/icons-material/Cancel';
import useUserInfo from './useUserInfo';
import WarningIcon from '@mui/icons-material/Warning';
import { useState, useEffect } from 'react';


export default function UserNavigation({ children }) {
  const sidebarWidth = 300;
  const {user} = useUserInfo();
  const isAdmin = user && user.isAdmin ? user.isAdmin : false; // Check if user is admin

  const [stripeOnboardingComplete, setStripeOnboardingComplete] = useState(true);
  const [loading, setLoading] = useState(true);  
  
  // Check Stripe onboarding status
  useEffect(() => {
    const checkStripeOnboarding = async () => {
      if (user && user.stripeOnboardingComplete !== undefined) {
        setStripeOnboardingComplete(user.stripeOnboardingComplete);
      } else {
        setStripeOnboardingComplete(false);
      }
      setLoading(false);
    };
    checkStripeOnboarding();
  }, [user]);

  const menuItems = [
    ['User profile', PersonOutlineIcon, '/user-info', false],
    ['Auction history', HistoryIcon, '/auction-history', false],
    ['Listing History', ListAltIcon, '/listing-history', false],
    ['Payment data', PaymentIcon, '/stripe-connect', !stripeOnboardingComplete],
  ];
  const adminItems = [
    ['User profile', PersonOutlineIcon, '/user-info', false],
    ['Review listings', HistoryIcon, '/review-listings', false],
    ['All Listings', ListAltIcon, '/auction-history', false],
    ['Rejected Listings', RejectedIcon, '/rejected-Listings', false],

  ];
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Box sx={{ display: 'flex', width: '100%', backgroundColor: '#F7F7F7', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Box
        sx={{
          minWidth: sidebarWidth,
          backgroundColor: '#F7F7F7',
          pt: 2,
          borderRight: '1px solid #e0e0e0',
        }}
      >
        <List >
          {(isAdmin ? adminItems : menuItems).map(([text, Icon, path, shouldHighlight]) => {
            const isSelected = location.pathname === path;
            const needsAttention = shouldHighlight && !loading;
            return (
              <ListItemButton
                key={text}
                onClick={() => navigate(path)}
                selected={isSelected}
                sx={{
                  // Highlight styling for incomplete payment setup
                  ...(needsAttention && {
                    backgroundColor: '#fff3cd !important',
                    borderLeft: '4px solid #ffc107',
                    '&:hover': {
                      backgroundColor: '#fff3cd !important',
                    },
                    '&.Mui-selected': {
                      backgroundColor: '#fff3cd !important',
                    }
                  })
                }}
              >
                <ListItemIcon>
                  {needsAttention ? (
                    <WarningIcon sx={{ color: '#ff9800' }} />
                  ) : (
                    <Icon />
                  )}
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <span>{text}</span>
                      {needsAttention && (
                        <Chip 
                          label="Setup Required" 
                          size="small" 
                          color="warning"
                          variant="outlined"
                          sx={{ fontSize: '0.7rem', height: 20 }}
                        />
                      )}
                    </Box>
                  } 
                />
              </ListItemButton>
            );
            })
          }
        </List>
      </Box>

      {/* Responsible to show the actual page */}
      <Box sx={{ flexGrow: 1, padding: 4, backgroundColor: '#fff' }}>
        {children}
      </Box>
    </Box>
  );
}
