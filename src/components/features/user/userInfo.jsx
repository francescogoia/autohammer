import { useState } from 'react';
import useUserInfo from './useUserInfo';
import { useNavigate } from 'react-router-dom'; //hook
import { Navigate } from 'react-router-dom'; //component
import { useAuth } from '../../features/user/AuthContext'; 
import UserNavigation from './userNavigation';

import {
  Avatar, Box, Button, Divider, TextField, Typography, Link,
  Dialog, DialogContent, DialogTitle, DialogActions
} from '@mui/material';

export default function UserInfo() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pwDialogOpen, setPwDialogOpen] = useState(false);
  //Change email
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [emailPassword, setEmailPassword] = useState('');
  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  
  const navigate = useNavigate();
  const { logout, isAuthenticated, loading } = useAuth();

  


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
    setSaveMessage,
    handleProfilePicChange,
    handleRemoveProfilePic,
    uploading,
  } = useUserInfo();

  if (loading) return <Typography>Loading...</Typography>;
  if (!isAuthenticated) return <Navigate to="/login" />; //if token is not valid you get redirectet to login

  
  //Test
  
  
  const handleLogout = () => {
    logout();             // isAuthenticated = false remove entfernt localStorage
    navigate('/');   //to landing page
  };





  //if (error) return <Typography color="error">{error}</Typography>; //otherwise error is on an empty page
  if (!user) return <Typography>Loading...</Typography>;

  return (
    <UserNavigation>
      <Box sx={{ flexGrow: 1, padding: 2, backgroundColor: '#fff',  margin: '0 auto' }}>
        <Typography fontWeight={600} fontSize="16px">Profile Photo</Typography>
  <Box mt={3} display="flex" flexWrap="wrap" gap={2} alignItems="flex-start">
  {/* Avatar + Get verified */}
  <Box
  sx={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minWidth: 100,
    mr: 4 
  }}
>
  <Avatar
    src={user.profile_picture}
    sx={{ width: 72, height: 72, bgcolor: '#EFEFEF' }}
  />

  {user.isAdmin ? (
    <Typography fontSize="14px" color="text.secondary" mt={1}>
      Logged in as Admin
    </Typography>
  ) : user.verified ? (
    <Typography fontSize="12px" color="#000" mt={1} fontWeight={600}>
  Verified <Box component="span" color="#1976d2">✓</Box>
</Typography>
  ) : (
    <Button
      variant="outlined"
      size="small"
      href="/verify"
      sx={{
        mt: 1,
        textTransform: 'none',
        fontSize: '13px',
        fontWeight: 500,
        color: '#333',
        borderColor: '#ccc',
        '&:hover': {
          backgroundColor: '#f5f5f5',
          borderColor: '#aaa'
        }
      }}
    >
      Get verified
    </Button>
  )}
</Box>

  {/* Upload + remove + requirements */}
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 0,
      flexGrow: 1,
      
    }}
  >
    <input
      type="file"
      accept="image/*"
      onChange={handleProfilePicChange}
      id="upload-photo"
      hidden
    />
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
          '&:hover': { bgcolor: '#FFEBEE' }
        }}
      >
        Upload Photo
      </Button>
    </label>

    <Button
      onClick={handleRemoveProfilePic}
      sx={{
        color: '#757575',
        textTransform: 'none',
        fontSize: '15px',
        mr: 5 // before Requirements
      }}
    >
      remove
    </Button>

    <Box>
      <Typography fontSize="14px" fontWeight={600}>Image requirements:</Typography>
      <Typography fontSize="14px" mt={0.5}>1. Min. 400 x 400px</Typography>
      <Typography fontSize="14px" mt={0.5}>2. Max. 2MB</Typography>
      <Typography fontSize="14px" mt={0.5}>3. Personal photo or company logo</Typography>
    </Box>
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
            <Typography fontSize="14px" mb={1.5} >Username</Typography>
            <TextField
              fullWidth
              size="small"
              value={form.username}
              
              InputProps={{ readOnly: true, sx: { backgroundColor: '#F5F5F5', borderRadius: '4px',cursor: 'default', '& .MuiOutlinedInput-notchedOutline': { border: 'none' } } }}
            />
          </Box>
          <Box mb={2}>
            <Typography fontSize="14px" mb={1.5}>Email address</Typography>
            <TextField
              fullWidth
              size="small"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              sx={{ backgroundColor: '#F5F5F5', borderRadius: '4px', '& .MuiOutlinedInput-notchedOutline': { border: 'none' } } }
            />
          </Box>


          <Box display="flex" gap={2} mb={2}>
            <Box flex="1">
              <Typography fontSize="14px" mb={1.5}>Postal Code</Typography>
              <TextField
                fullWidth
                size="small"
                value={form.location?.postalCode || ''}
                onChange={e => setForm({ ...form,location: { ...form.location, postalCode: e.target.value }})}
                sx={{ backgroundColor: '#F5F5F5', borderRadius: '4px', '& .MuiOutlinedInput-notchedOutline': { border: 'none' } }}
              />
            </Box>
            <Box flex="1">
              <Typography fontSize="14px" mb={1.5}>City</Typography>
              <TextField
                fullWidth
                size="small"
                value={form.location?.city || ''}
              onChange={e => setForm({ ...form, location: { ...form.location, city: e.target.value } })}
                sx={{ backgroundColor: '#F5F5F5', borderRadius: '4px', '& .MuiOutlinedInput-notchedOutline': { border: 'none' } }}
              />
            </Box>
            <Box flex="1">
            <Typography fontSize="14px" mb={1.5}>Country</Typography>
            <TextField
              fullWidth
              size="small"
              //label="Country"
              value={form.location?.country || ''}
              onChange={e => setForm({ ...form, location: { ...form.location, country: e.target.value } })}
              sx={{ backgroundColor: '#F5F5F5', borderRadius: '4px', '& .MuiOutlinedInput-notchedOutline': { border: 'none' } }}
            />
        </Box>
          </Box>
        
        </Box>

        <Box display="flex" justifyContent="space-between" alignItems="center" mt={4} flexWrap="wrap">
          <Button onClick={handleLogout} sx={{ textTransform: 'none', color: '#505050', fontSize: '14px', fontWeight: 500 }}>
            Logout
          </Button>
          <Button onClick={() => setConfirmOpen(true)} sx={{ textTransform: 'none', color: '#E51C23', fontSize: '14px', fontWeight: 500 }}>
            Delete account
          </Button>
          <Button sx={{ textTransform: 'none', fontSize: '14px' }} onClick={() => {setPwSuccess(''); setPwError(''); setPwDialogOpen(true);}}>
            Change password
          </Button>
          
          <Button variant="contained" onClick={() => {

          if (form.email !== user.email) {
          setEmailDialogOpen(true);
          } else {
           handleSaveChanges(); // direct save if email hasn't changed
          }
  }} sx={{
            textTransform: 'none', backgroundColor: '#505050', color: '#fff', height: 40,
            fontWeight: 500, fontSize: '14px', boxShadow: '0px 2px 4px rgba(0,0,0,0.2)',
            '&:hover': { backgroundColor: '#404040' }
          }}>
            Save changes
          </Button>
          </Box>
          {saveMessage && <Typography color="success.main" mt={2} textAlign="right">{saveMessage}</Typography>}
          {error && <Typography color="error" mt={2} textAlign="right">{error}</Typography>}
        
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
      
      <Dialog open={emailDialogOpen} onClose={() => setEmailDialogOpen(false)}>
  <DialogTitle>Confirm Email Change</DialogTitle>
  <DialogContent>
    <Typography mb={2}>
      You are changing your email from <strong>{user.email}</strong> to <strong>{form.email}</strong>.
    </Typography>
    <TextField
      label="Current password"
      type="password"
      fullWidth
      value={emailPassword}
      onChange={(e) => setEmailPassword(e.target.value)}
      margin="dense"
    />
    {pwError && (
    <Typography color="error" mt={2}>
      {pwError}
    </Typography>
  )}
    {/* Successmessage Email */}
    {saveMessage && (
  <Typography color="success.main" mt={2}>
    {saveMessage} 
  </Typography>
)}
  </DialogContent>
  <DialogActions>
    <Button
      onClick={() => {
        setEmailDialogOpen(false);
        setEmailPassword('');
        setPwError('');
        setForm((prev) => ({ ...prev, email: user.email })); //form back to the prev email
      }}
    >
      Cancel
    </Button>
    <Button
      variant="contained"
      onClick={async () => {
        
        if (!isValidEmail(form.email)) {
      setPwError('Please enter a valid email address.');
      return;
    }
      
        try {
      const success = await handleSaveChanges(emailPassword);
      if (!success) {
        console.error('Failed to save changes with email confirmation');
      }
    } catch (err) {
      console.error('Unexpected error in Confirm button:', err);
    } finally {
      setEmailDialogOpen(false);  // schließe Dialog trotzdem
      setEmailPassword('');
    }
  }}
    >
      Confirm
    </Button>
  </DialogActions>
</Dialog>

      <Dialog open={pwDialogOpen} onClose={() => setPwDialogOpen(false)}>
        <DialogTitle>Change Password</DialogTitle>
        <DialogContent>
          <TextField margin="dense" label="Old Password" type="password" fullWidth value={pwForm.oldPassword} onChange={e => setPwForm({ ...pwForm, oldPassword: e.target.value })} />
          <TextField margin="dense" label="New Password" type="password" fullWidth value={pwForm.newPassword} onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} />
          <TextField margin="dense" label="Confirm New Password" type="password" fullWidth value={pwForm.confirmPassword} onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })} />  
          {pwError && <Typography color="error">{pwError}</Typography>}
          {pwSuccess && <Typography color="success.main">{pwSuccess}</Typography>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPwDialogOpen(false)} color="inherit">Cancel</Button>

          <Button
          onClick={async () => {
            const success = await handleChangePassword();
            if (success) {
              setTimeout(() => {
              setPwDialogOpen(false);
             }, 700);
    
            }
          }}
          color="primary" 
          variant="contained"
        >
          Change
        </Button>

        </DialogActions>
      </Dialog>

      
    </UserNavigation>
  );
}
