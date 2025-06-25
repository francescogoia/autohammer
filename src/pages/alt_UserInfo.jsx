import React, { useState, useEffect } from 'react';
import {Avatar,Box,Button,Divider,List,ListItemButton,ListItemIcon,ListItemText,TextField,Typography,Link,Dialog,DialogContent,DialogTitle,DialogActions 
} from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import HistoryIcon from '@mui/icons-material/History';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PaymentIcon from '@mui/icons-material/Payment';

const API_BASE = 'http://localhost:5001/api';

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

  const [pwDialogOpen, setPwDialogOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  const [saveMessage, setSaveMessage] = useState('');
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
      const res = await fetch(`${API_BASE}/me`, {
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
      const res = await fetch(`${API_BASE}/me`, {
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
  

  //Change Password
 

const handleChangePassword = async () => {
  setPwError('');
  setPwSuccess('');
  const token = localStorage.getItem('token');
  if (!token) {
    setPwError('No token found.');
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/me/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(pwForm),
    });
    const data = await res.json();
    if (res.ok) {
      setPwSuccess('Password changed successfully.');
      setPwForm({ oldPassword: '', newPassword: '' });
      setTimeout(() => setPwDialogOpen(false),1000); //windows stays open a bit
    } else {
      setPwError(data.message || 'Password change failed.');
    }
  } catch (err) {
    setPwError('Server error.');
  }

  
};
const handleSaveChanges = async () => {
  setError('');
  const token = localStorage.getItem('token');
  if (!token) {
    setError('No token found.');
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        first_name: form.firstName,
        last_name: form.lastName,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setUser({ ...user, first_name: form.firstName, last_name: form.lastName });
      setSaveMessage('Changes saved successfully.');
      setTimeout(() => setSaveMessage(''), 2000);
    } else {
      setError(data.message || 'Update failed.');
    }
  } catch (err) {
    console.error('Fetch/JSON error:', err);
    setError('Server error. (from Userinfo.jsx)');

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
      <Box mt={3} display="flex" flexWrap="wrap" alignItems="flex-start">
  {/* Avatar + Upload */}
  <Box
    sx={{
      flexBasis: { xs: '100%', sm: '250px' },
      flexGrow: 1,
      display: 'flex',
      alignItems: 'center',
      mb: { xs: 2, sm: 0 },
      minWidth: 0,
    }}
  >
    <Avatar sx={{ width: 72, height: 72, bgcolor: '#EFEFEF' }} />
    <Box ml={2} sx={{ width: '100%' }}>
      <input type="file" id="upload-photo" hidden />
      <label htmlFor="upload-photo">
        <Button
          variant="outlined"
          component="span"
          fullWidth
          sx={{
            textTransform: 'none',
            color: '#E51C23',
            borderColor: '#E51C23',
            height: 36,
            fontSize: '14px',
            fontWeight: 500,
            bgcolor: '#fff',
            '&:hover': { bgcolor: '#FFEBEE' },
            minWidth: 0,
            maxWidth: { xs: '100%', sm: 120 },
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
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

  {/* Requirements */}
  <Box
    sx={{
      flexBasis: { xs: '100%', sm: '350px' },
      flexGrow: 2,
      mb: { xs: 2, sm: 0 },
      minWidth: 0,
    }}
  >
    <Typography fontSize="14px" fontWeight={600}>Image requirements:</Typography>
    <Typography fontSize="14px" mt={0.5}>1. Min. 400 x 400px</Typography>
    <Typography fontSize="14px" mt={0.5}>2. Max. 2MB</Typography>
    <Typography fontSize="14px" mt={0.5}>3. Your face or company logo</Typography>
  </Box>

  {/* Verify */}
  <Box
    sx={{
      flexBasis: { xs: '100%', sm: '120px' },
      flexGrow: 1,
      textAlign: { xs: 'left', sm: 'right' },
      mt: { xs: 2, sm: 0 },
      minWidth: 0,
    }}
  >
    <Link href="#" underline="hover" fontSize="16px" sx={{ color: '#000000' }}>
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
                value={form.firstName} //acutal value, not placeholder
                onChange={e => setForm({ ...form, firstName: e.target.value })} //not read only anymore
                sx={{
                  backgroundColor: '#F5F5F5',
                  borderRadius: '4px',
                  '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
        }}
              />
            </Box>
            <Box flex="1">
              <Typography fontSize="14px" mb={1.5}>Surname</Typography>
              <TextField
                fullWidth
                size="small"
                value={form.lastName} //not placeholder anymore
                onChange={e => setForm({ ...form, lastName: e.target.value })}
                sx={{
                  backgroundColor: '#F5F5F5',
                  borderRadius: '4px',
                  '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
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
            onClick={() => setPwDialogOpen(true)}
          >
            Change password
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveChanges}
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
          {saveMessage && (
          <Typography color="success.main" mt={2}>
          {saveMessage}
          </Typography>
)}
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
<Dialog open={pwDialogOpen} onClose={() => setPwDialogOpen(false)}>
  <DialogTitle>Change Password</DialogTitle>
  <DialogContent>
    <TextField
      margin="dense"
      label="Old Password"
      type="password"
      fullWidth
      value={pwForm.oldPassword}
      onChange={e => setPwForm({ ...pwForm, oldPassword: e.target.value })}
    />
    <TextField
      margin="dense"
      label="New Password"
      type="password"
      fullWidth
      value={pwForm.newPassword}
      onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
    />
    {pwError && <Typography color="error">{pwError}</Typography>}
    {pwSuccess && <Typography color="success.main">{pwSuccess}</Typography>}
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setPwDialogOpen(false)} color="inherit">
      Cancel
    </Button>
    <Button onClick={handleChangePassword} color="primary" variant="contained">
      Change
    </Button>
  </DialogActions>
</Dialog>

      </Box>
    </Box>
  );
}
