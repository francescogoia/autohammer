import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const router = express.Router();

router.post('/register', async (req, res) => { //hier mal noch testen ob man alle braucht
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
    // check mandatory fields
    if (!email || !password || !username) {
      return res.status(400).json({ error: 'E-Mail, Passwort und Username sind erforderlich' });
    }

    // Check Email evtl noch username
    const exists = await User.findOne({ email: email.toLowerCase() }); //Emails are always lowercase Maybe delete it here
    if (exists) {
      return res.status(400).json({ error: 'E-Mail bereits registriert' });
    }

    const hashedPassword = await bcrypt.hash(password, 10); // Hashing happens here

    // Benutzer erstellen
    const user = new User({
      email: email.toLowerCase(), //email always lower case
      password: hashedPassword,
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