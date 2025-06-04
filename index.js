// Importiere benötigte Module
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Test-Route
app.get('/', (req, res) => {
  res.send('Hello from backend!');
});

// POST: Demo-Login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  // 🧪 HARDCODED DEMO USER
  if (email === 'demo@example.com' && password === '1234') {
    return res.status(200).json({ message: 'Login erfolgreich (Demo)' });
  }

  res.status(401).json({ error: 'E-Mail oder Passwort falsch' });
});

// Server starten
app.listen(PORT, () => {
  console.log(`🚀 Server läuft auf http://localhost:${PORT}`);
});