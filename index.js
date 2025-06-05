require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const User = require('./models/User'); // ⬅️ Stelle sicher, dass du diese Datei hast!

const app = express();
const PORT = process.env.PORT || 5000;

// MongoDB-Verbindung
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB verbunden'))
.catch(err => console.error('❌ MongoDB Fehler:', err));

// Middleware
app.use(cors());
app.use(express.json());

// Test-Route
app.get('/', (req, res) => {
  res.send('Hello from backend!');
});

// POST: Registrierung (neuen User anlegen)
app.post('/api/register', async (req, res) => {
  const { email, password } = req.body;

  try {
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ error: 'User existiert bereits' });
    }

    const newUser = new User({ email, password });
    await newUser.save();

    res.status(201).json({ message: '✅ User erstellt' });
  } catch (err) {
    res.status(500).json({ error: 'Fehler beim Erstellen des Users' });
  }
});

// POST: Login (check DB)
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'E-Mail oder Passwort falsch' });
    }

    res.status(200).json({ message: '✅ Login erfolgreich (DB)' });
  } catch (err) {
    res.status(500).json({ error: 'Serverfehler', details: err.message });
  }
});

// Server starten
app.listen(PORT, () => {
  console.log(`🚀 Server läuft auf http://localhost:${PORT}`);
});
