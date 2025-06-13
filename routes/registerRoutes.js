import express from 'express';
import User from '../models/User.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  const {
  email,
  password,
  username,
  first_name,
  last_name,
  profile_picture,        
  stripe_account_id,
  verified

} = req.body;

  try {
    // Pflichtfelder prüfen
    if (!email || !password || !username) {
      return res.status(400).json({ error: 'E-Mail, Passwort und Username sind erforderlich' });
    }

    // Doppelte E-Mail prüfen
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ error: 'E-Mail bereits registriert' });
    }

    // Benutzer erstellen
    const user = new User({
      email,
      password,
      username,
      first_name,
      last_name,
      profile_picture,
      stripe_account_id,
      verified
    });

    await user.save();

    res.status(201).json({ message: 'Benutzer erfolgreich registriert' });
  } catch (err) {
    console.error('Fehler beim Registrieren:', err);
    res.status(500).json({ error: 'Serverfehler' });
  }
});

export default router;