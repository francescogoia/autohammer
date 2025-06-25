import React, { useState } from 'react';
import useUserInfo from './useUserInfo';
import { useNavigate } from 'react-router-dom';
import {
  Avatar, Box, Button, Divider, List, ListItemButton,
  ListItemIcon, ListItemText, TextField, Typography, Link,
  Dialog, DialogContent, DialogTitle, DialogActions
} from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import HistoryIcon from '@mui/icons-material/History';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PaymentIcon from '@mui/icons-material/Payment';

const sidebarWidth = 240;

export default function UserInfo() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pwDialogOpen, setPwDialogOpen] = useState(false);
  const navigate = useNavigate();
  //Navigation List
  const menuItems = [
    ['User profile', <PersonOutlineIcon />, '/user-profile'],
    ['Auction history', <HistoryIcon />, '/auction-history'],
    ['Listing History', <ListAltIcon />, '/listing-history'],
    ['Payment data', <PaymentIcon />, '/payment-data'],
  ];

  const {
    user,
    form,
    setForm,
    error,
    saveMessage,
    handleSaveChanges,
    handleDeleteAccount,
    pwForm,
    setPwForm,
    handleChangePassword,
    pwError,
    pwSuccess,
    setPwSuccess,
    setPwError,
  } = useUserInfo();

  if (error) return <Typography color="error">{error}</Typography>;
  if (!user) return <Typography>Loading...</Typography>;

  
  return (
    <Box sx={{ display: 'flex', width: '100%', backgroundColor: '#F7F7F7' }}>
      <Box
        sx={{
          width: sidebarWidth,
          backgroundColor: '#F7F7F7',
          p: 2,
          borderRight: '1px solid #e0e0e0',
        }}
      >
        <List disablePadding>
          {menuItems.map(([text, icon, path], i) => (
        <ListItemButton
          key={text}
          selected={i === 0} // Optional: Auswahlzustand
          onClick={() => navigate(path)} // 👈 Navigation einbauen
        >
          <ListItemIcon>{icon}</ListItemIcon>
          <ListItemText primary={text} />
        </ListItemButton>
      ))}
    </List>
      </Box>

      <Box sx={{ flexGrow: 1, padding: 4, backgroundColor: '#fff' }}>
        <Typography fontWeight={600} fontSize="16px">Profile Photo</Typography>
        <Box mt={3} display="flex" flexWrap="wrap" alignItems="flex-start">
          <Box sx={{ flexBasis: { xs: '100%', sm: '250px' }, flexGrow: 1, display: 'flex', alignItems: 'center', mb: { xs: 2, sm: 0 }, minWidth: 0 }}>
            <Avatar sx={{ width: 72, height: 72, bgcolor: '#EFEFEF' }} />
            <Box ml={2} sx={{ width: '100%' }}>
              <input type="file" id="upload-photo" hidden />
              <label htmlFor="upload-photo">
                <Button
                  variant="outlined"
                  component="span"
                  fullWidth
                  sx={{ textTransform: 'none', color: '#E51C23', borderColor: '#E51C23', height: 36, fontSize: '14px', fontWeight: 500, bgcolor: '#fff', '&:hover': { bgcolor: '#FFEBEE' }, minWidth: 0, maxWidth: { xs: '100%', sm: 120 }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  Upload Photo
                </Button>
              </label>
              <Button sx={{ ml: 1, color: '#757575', textTransform: 'none', fontSize: '13px' }}>remove</Button>
            </Box>
          </Box>
          <Box sx={{ flexBasis: { xs: '100%', sm: '350px' }, flexGrow: 2, mb: { xs: 2, sm: 0 }, minWidth: 0 }}>
            <Typography fontSize="14px" fontWeight={600}>Image requirements:</Typography>
            <Typography fontSize="14px" mt={0.5}>1. Min. 400 x 400px</Typography>
            <Typography fontSize="14px" mt={0.5}>2. Max. 2MB</Typography>
            <Typography fontSize="14px" mt={0.5}>3. Your face or company logo</Typography>
          </Box>
          <Box sx={{ flexBasis: { xs: '100%', sm: '120px' }, flexGrow: 1, textAlign: { xs: 'left', sm: 'right' }, mt: { xs: 2, sm: 0 }, minWidth: 0 }}>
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
                value={form.firstName}
                onChange={e => setForm({ ...form, firstName: e.target.value })}
                sx={{ backgroundColor: '#F5F5F5', borderRadius: '4px', '& .MuiOutlinedInput-notchedOutline': { border: 'none' } }}
              />
            </Box>
            <Box flex="1">
              <Typography fontSize="14px" mb={1.5}>Surname</Typography>
              <TextField
                fullWidth
                size="small"
                value={form.lastName}
                onChange={e => setForm({ ...form, lastName: e.target.value })}
                sx={{ backgroundColor: '#F5F5F5', borderRadius: '4px', '& .MuiOutlinedInput-notchedOutline': { border: 'none' } }}
              />
            </Box>
          </Box>
          <Box mb={2}>
            <Typography fontSize="14px" mb={1.5}>Username</Typography>
            <TextField
              fullWidth
              size="small"
              placeholder={form.username}
              InputProps={{ readOnly: true, sx: { backgroundColor: '#F5F5F5', borderRadius: '4px', '& .MuiOutlinedInput-notchedOutline': { border: 'none' } } }}
            />
          </Box>
          <Box>
            <Typography fontSize="14px" mb={1.5}>Email address</Typography>
            <TextField
              fullWidth
              size="small"
              placeholder={form.email}
              InputProps={{ readOnly: true, sx: { backgroundColor: '#F5F5F5', borderRadius: '4px', '& .MuiOutlinedInput-notchedOutline': { border: 'none' } } }}
            />
          </Box>
        </Box>

        <Box display="flex" justifyContent="space-between" alignItems="center" mt={4} flexWrap="wrap">
          <Button onClick={() => setConfirmOpen(true)} sx={{ textTransform: 'none', color: '#E51C23', fontSize: '14px', fontWeight: 500 }}>Delete account</Button>
          <Button sx={{ textTransform: 'none', fontSize: '14px' }} onClick={() => setPwDialogOpen(true)}>Change password</Button>
          <Button variant="contained" onClick={handleSaveChanges} sx={{ textTransform: 'none', backgroundColor: '#505050', color: '#fff', height: 40, fontWeight: 500, fontSize: '14px', boxShadow: '0px 2px 4px rgba(0,0,0,0.2)', '&:hover': { backgroundColor: '#404040' } }}>
            Save changes
          </Button>
          {saveMessage && <Typography color="success.main" mt={2}>{saveMessage}</Typography>}
        </Box>

        <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
          <DialogTitle>Delete Account</DialogTitle>
          <DialogContent>
            <Typography>Are you sure you want to delete your account? This cannot be undone.</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmOpen(false)} color="inherit">Cancel</Button>
            <Button onClick={handleDeleteAccount} color="error" variant="contained">Delete</Button>
          </DialogActions>
        </Dialog>

        <Dialog open={pwDialogOpen} onClose={() => setPwDialogOpen(false)}>
          <DialogTitle>Change Password</DialogTitle>
          <DialogContent>
            <TextField margin="dense" label="Old Password" type="password" fullWidth value={pwForm.oldPassword} onChange={e => setPwForm({ ...pwForm, oldPassword: e.target.value })} />
            <TextField margin="dense" label="New Password" type="password" fullWidth value={pwForm.newPassword} onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} />
            {pwError && <Typography color="error">{pwError}</Typography>}
            {pwSuccess && <Typography color="success.main">{pwSuccess}</Typography>}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPwDialogOpen(false)} color="inherit">Cancel</Button>
            <Button onClick={handleChangePassword} color="primary" variant="contained">Change</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
}