import React, { useState, useEffect } from 'react';
import {Avatar,Box,Button,Divider,List,ListItemButton,ListItemIcon,ListItemText,TextField,Typography,Link,Dialog,DialogContent,DialogTitle,DialogActions 
} from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import HistoryIcon from '@mui/icons-material/History';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PaymentIcon from '@mui/icons-material/Payment';

const sidebarWidth = 240;

export default function UserInfo() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
  });
  const [error, setError] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false); // Delete Conformation
//get Data 

  useEffect(() => {
    const fetchUser = async () => {
      const localUser = localStorage.getItem('user');
          if (localUser) {
          try {
        const u = JSON.parse(localUser);
        setUser(u);
        setForm({
          firstName: u.first_name || '',
          lastName: u.last_name || '',
          username: u.username || '',
          email: u.email || '',
        });
      } catch {
        localStorage.removeItem('user');
      }
    }

    // checktoken
    const token = localStorage.getItem('token');
    if (!token) {
      setError('No token found. Please log in.');
      return;
    }

    //reworked API-Request mit async/await
    try {
      const res = await fetch('http://localhost:5001/api/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (data.user) {
        setUser(data.user);
        setForm({
          firstName: data.user.first_name || '',
          lastName: data.user.last_name || '',
          username: data.user.username || '',
          email: data.user.email || '',
        });
      } else {
        setError(data.error || 'Unknown error');
      }
    } catch (err) {
      setError('Server error');
    }
  };

  fetchUser();
}, []);

  if (error) return <Typography color="error">{error}</Typography>;
  if (!user) return <Typography>Loading...</Typography>;

const handleDeleteAccount = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('No token found.');
      return;
    }

    try {
      const res = await fetch('http://localhost:5001/api/me', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login'; // 🆕 weiterleitung
      } else {
        const data = await res.json();
        alert(data.message || 'Account deletion failed.');
      }
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Server error. Please try again later.');
    }
  };


//Design 
  return (
    <Box sx={{ display: 'flex', width: '100%', backgroundColor: '#F7F7F7' }}>
      {/* Sidebar in a Box */}
      <Box
        sx={{
          width: sidebarWidth,
          backgroundColor: '#F7F7F7',
          p: 2,
          borderRight: '1px solid #e0e0e0',
        }}
      >
        <List disablePadding>
          {[['User profile', <PersonOutlineIcon />],
            ['Auction history', <HistoryIcon />],
            ['Listing History', <ListAltIcon />],
            ['Payment data', <PaymentIcon />]].map(([text, icon], i) => (
            <ListItemButton key={text} selected={i === 0}>
              <ListItemIcon>{icon}</ListItemIcon>
              <ListItemText primary={text} />
            </ListItemButton>
          ))}
        </List>
      </Box>

      {/* Mainpart */}
      <Box
        sx={{
          flexGrow: 1,
          padding: 4,
          backgroundColor: '#fff',
        }}
      >
        <Typography fontWeight={600} fontSize="16px">Profile Photo</Typography>

        <Box mt={3} display="flex" flexWrap="nowrap" alignItems="center">
          <Box sx={{ width: '25%', display: 'flex', alignItems: 'center' }}>
            <Avatar sx={{ width: 72, height: 72, bgcolor: '#EFEFEF' }} />
            <Box ml={2}>
              <input type="file" id="upload-photo" hidden />
              <label htmlFor="upload-photo">
                <Button
                  variant="outlined"
                  component="span"
                  sx={{
                    textTransform: 'none',
                    color: '#E51C23',
                    borderColor: '#E51C23',
                    height: 36,
                    fontSize: '14px',
                    fontWeight: 500,
                    bgcolor: '#fff',
                    '&:hover': { bgcolor: '#FFEBEE' },
                  }}
                >
                  Upload Photo
                </Button>
              </label>
              <Button
                sx={{
                  ml: 1,
                  color: '#757575',
                  textTransform: 'none',
                  fontSize: '13px',
                }}
              >
                remove
              </Button>
            </Box>
          </Box>

          <Box sx={{ width: '60%' }}>
            <Typography fontSize="14px" fontWeight={600}>Image requirements:</Typography>
            <Typography fontSize="14px" mt={0.5}>1. Min. 400 x 400px</Typography>
            <Typography fontSize="14px" mt={0.5}>2. Max. 2MB</Typography>
            <Typography fontSize="14px" mt={0.5}>3. Your face or company logo</Typography>
          </Box>

          <Box sx={{ width: '15%', textAlign: 'right' }}>
            <Link href="#" underline="hover" fontSize="13px" sx={{ color: '#000000' }}>
              Verify
            </Link>
          </Box>
        </Box>

        <Divider sx={{ my: 4, borderColor: '#E0E0E0' }} />

        <Typography fontWeight={600} fontSize="16px">User Details</Typography>

        <Box mt={3}>
          <Box display="flex" gap={2} mb={2}>
            <Box flex="1">
              <Typography fontSize="14px" mb={1.5}>Name</Typography>
              <TextField
                fullWidth
                size="small"
                placeholder={form.firstName}
                InputProps={{
                  readOnly: true,
                  sx: {
                    backgroundColor: '#F5F5F5',
                    borderRadius: '4px',
                    '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                  },
                }}
              />
            </Box>
            <Box flex="1">
              <Typography fontSize="14px" mb={1.5}>Surname</Typography>
              <TextField
                fullWidth
                size="small"
                placeholder={form.lastName}
                InputProps={{
                  readOnly: true,
                  sx: {
                    backgroundColor: '#F5F5F5',
                    borderRadius: '4px',
                    '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                  },
                }}
              />
            </Box>
          </Box>

          <Box mb={2}>
            <Typography fontSize="14px" mb={1.5}>Username</Typography>
            <TextField
              fullWidth
              size="small"
              placeholder={form.username}
              InputProps={{
                readOnly: true,
                sx: {
                  backgroundColor: '#F5F5F5',
                  borderRadius: '4px',
                  '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                },
              }}
            />
          </Box>

          <Box>
            <Typography fontSize="14px" mb={1.5}>Email address</Typography>
            <TextField
              fullWidth
              size="small"
              placeholder={form.email}
              InputProps={{
                readOnly: true,
                sx: {
                  backgroundColor: '#F5F5F5',
                  borderRadius: '4px',
                  '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                },
              }}
            />
          </Box>
        </Box>

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mt={4}
          flexWrap="wrap"
        >
          <Button
            onClick={() => setConfirmOpen(true)}
            sx={{
              textTransform: 'none',
              color: '#E51C23',
              fontSize: '14px',
              fontWeight: 500,
            }}
          >
            Delete account
          </Button>
          <Button
            sx={{
              textTransform: 'none',
              fontSize: '14px',
            }}
          >
            Change password
          </Button>
          <Button
            variant="contained"
            sx={{
              textTransform: 'none',
              backgroundColor: '#505050',
              color: '#fff',
              height: 40,
              fontWeight: 500,
              fontSize: '14px',
              boxShadow: '0px 2px 4px rgba(0,0,0,0.2)',
              '&:hover': { backgroundColor: '#404040' },
            }}
          >
            Save changes
          </Button>
        </Box>
        <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}> {/* 🆕 */}
          <DialogTitle>Delete Account</DialogTitle> {/* 🆕 */}
          <DialogContent> {/* 🆕 */}
            <Typography>Are you sure you want to delete your account? This cannot be undone.</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button onClick={handleDeleteAccount} color="error" variant="contained">
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
}
