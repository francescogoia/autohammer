//basic Index file for backend in this stage it is merely for debugging purposes
const express = require('express');
const app = express();
const PORT = process.env.PORT || 5000;

app.get('/', (req, res) => {
  res.send('Hello from backend!');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));



const dotenv = require('dotenv');

const Theater = require('./models/Theater');



// route to get all theaters
app.get('/theaters', async (req, res) => {
  try {
    const theaters = await Theater.find();  // use Mongoose to fetch theaters
    res.json(theaters);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});