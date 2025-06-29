import express from 'express';
import bcrypt from 'bcryptjs';
import { checkAuthentication } from '../middleware/authMiddleware.js';
import User from '../models/User.js'; // Assuming you have a User model
console.log('userInfo routes loaded');
const router = express.Router();

router.get('/me', checkAuthentication, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'Access granted', user }); 
  } catch (error) {
    console.error('Error fetching user info:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message }); 
  }
});
//Upload picture
//Patch only chances one field 
router.patch('/me', checkAuthentication, async (req, res) => {
  const { profile_picture } = req.body;

  if (!profile_picture) {
    return res.status(400).json({ message: 'Profilbild fehlt.' });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.profile_picture = profile_picture;
    await user.save();

    res.json({ message: 'Profilbild aktualisiert', user: { profile_picture: user.profile_picture } });
  } catch (error) {
    console.error('Fehler beim Speichern des Profilbilds:', error);
    res.status(500).json({ message: 'Serverfehler', error: error.message });
  }
});

//remove picture
router.patch('/me/remove-picture', checkAuthentication, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.profile_picture = ''; //empty string to remove the picture
    await user.save();

    res.json({ message: 'Profile picture removed successfully' });
  } catch (error) {
    console.error('Error removing profile picture:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});


router.delete('/me', checkAuthentication, async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.user.id);

    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'Account successfully deleted' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/me/password', checkAuthentication, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ message: 'Old and new password required.' });
  }
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Old password is incorrect.' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password changed successfully.' });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/me', checkAuthentication, async (req, res) => {
  const { first_name, last_name } = req.body;
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (first_name !== undefined) user.first_name = first_name;
    if (last_name !== undefined) user.last_name = last_name;

    await user.save();
    res.json({ message: 'User updated successfully', user: { first_name: user.first_name, last_name: user.last_name } });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Server error (Backend)', error: error.message });
  }
});

export default router;