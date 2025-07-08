import { Box, List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import HistoryIcon from '@mui/icons-material/History';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PaymentIcon from '@mui/icons-material/Payment';
import useUserInfo from './useUserInfo';



export default function UserNavigation({ children }) {
  const sidebarWidth = 240;
  const {user} = useUserInfo();
  const isAdmin = user && user.isAdmin ? user.isAdmin : false; // Check if user is admin
  const menuItems = [
    ['User profile', PersonOutlineIcon, '/user-info'],
    ['Auction history', HistoryIcon, '/auction-history'],
    ['Listing History', ListAltIcon, '/listing-history'],
    ['Payment data', PaymentIcon, '/payment-data'],
  ];
  const adminItems = [
    ['User profile', PersonOutlineIcon, '/user-info'],
    ['Review listings', HistoryIcon, '/review-listings'],
    ['Active Listings', ListAltIcon, '/auction-history'],
    ['Listing History', ListAltIcon, '/listing-history'],

  ];
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Box sx={{ display: 'flex', width: '100%', backgroundColor: '#F7F7F7', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Box
        sx={{
          width: sidebarWidth,
          backgroundColor: '#F7F7F7',
          pt: 2,
          borderRight: '1px solid #e0e0e0',
        }}
      >
        <List >
          {(isAdmin ? adminItems : menuItems).map(([text, Icon, path]) => (
              <ListItemButton
                key={text}
                onClick={() => navigate(path)}
                selected={location.pathname === path}
              >
                <ListItemIcon><Icon /></ListItemIcon>
                <ListItemText primary={text} />
              </ListItemButton>
            ))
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
