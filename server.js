// Simple Node.js backend for Servease
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Universal CORS middleware
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

app.use(express.json());

// Helper: Read data.json or initialize if missing
function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ users: [], services: [] }, null, 2));
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

// Helper: Write to data.json
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Register endpoint
app.post('/api/register', (req, res) => {
  const { username, email, password, isProvider } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const data = readData();
  if (data.users.some(u => u.username === username || u.email === email)) {
    return res.status(409).json({ error: 'Username or email already exists.' });
  }
  const newUser = {
    id: Date.now(),
    username,
    email,
    password, // In production, hash the password!
    isProvider: !!isProvider,
    createdAt: new Date().toISOString(),
    lastLogin: null,
    bookings: [], // Initialize bookings for new users
    reviews: [] // Initialize reviews for new users
  };
  data.users.push(newUser);
  writeData(data);
  res.json({ success: true, user: newUser });
});

// Login endpoint
app.post('/api/login', (req, res) => {
  const { usernameOrEmail, password } = req.body;
  if (!usernameOrEmail || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const data = readData();
  const user = data.users.find(u => (u.username === usernameOrEmail || u.email === usernameOrEmail) && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }
  user.lastLogin = new Date().toISOString();
  writeData(data);
  res.json({ success: true, user });
});

// (Optional) Get all users (for testing/demo)
app.get('/api/users', (req, res) => {
  const data = readData();
  res.json(data.users);
});

// Add a new service as a provider
app.post('/api/services', (req, res) => {
  const { providerId, name, type, price, description } = req.body;
  if (!providerId || !name || !type || !price || !description) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const data = readData();
  const provider = data.users.find(u => u.id === providerId);
  if (!provider) {
    return res.status(404).json({ error: 'Provider not found.' });
  }
  const newService = {
    id: Date.now(),
    name,
    type,
    price,
    description,
    providerId,
    bookings: [],
    reviews: []
  };
  data.services = data.services || [];
  data.services.push(newService);
  provider.services = provider.services || [];
  provider.services.push(newService.id);
  writeData(data);
  res.json({ success: true, service: newService });
});

// Book a service
app.post('/api/book', (req, res) => {
  const { userId, serviceId, date, time, timeToReach } = req.body;
  if (!userId || !serviceId || !date || !time || !timeToReach) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const data = readData();
  const user = data.users.find(u => u.id === userId);
  const service = (data.services || []).find(s => s.id === serviceId);
  if (!user || !service) {
    return res.status(404).json({ error: 'User or service not found.' });
  }
  const booking = { userId, serviceId, date, time, timeToReach };
  user.bookings = user.bookings || [];
  user.bookings.push(booking);
  service.bookings = service.bookings || [];
  service.bookings.push(booking);
  writeData(data);
  res.json({ success: true, booking });
});

// Leave a review
app.post('/api/review', (req, res) => {
  const { userId, serviceId, providerId, rating, comment } = req.body;
  if (!userId || !serviceId || !providerId || !rating || !comment) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const data = readData();
  const user = data.users.find(u => u.id === userId);
  const provider = data.users.find(u => u.id === providerId);
  const service = (data.services || []).find(s => s.id === serviceId);
  if (!user || !provider || !service) {
    return res.status(404).json({ error: 'User, provider, or service not found.' });
  }
  const review = { userId, serviceId, providerId, rating, comment };
  user.reviews = user.reviews || [];
  user.reviews.push(review);
  provider.reviews = provider.reviews || [];
  provider.reviews.push(review);
  service.reviews = service.reviews || [];
  service.reviews.push(review);
  writeData(data);
  res.json({ success: true, review });
});

// Add a user-submitted question
app.post('/api/question', (req, res) => {
  const { question } = req.body;
  if (!question) {
    return res.status(400).json({ error: 'Question is required.' });
  }
  const data = readData();
  data.questions = data.questions || [];
  data.questions.push({ question, answer: null });
  writeData(data);
  res.json({ success: true });
});

// Admin: Add or update an answer to a user question by index
app.patch('/api/question/:index', (req, res) => {
  const { index } = req.params;
  const { answer } = req.body;
  const data = readData();
  data.questions = data.questions || [];
  if (!data.questions[index]) {
    return res.status(404).json({ error: 'Question not found.' });
  }
  data.questions[index].answer = answer;
  writeData(data);
  res.json({ success: true, question: data.questions[index] });
});

// Get all user-submitted questions
app.get('/api/questions', (req, res) => {
  const data = readData();
  res.json(data.questions || []);
});

// Get all services (for browse page)
app.get('/api/services', (req, res) => {
  const data = readData();
  res.json(data.services || []);
});

app.listen(PORT, () => {
  console.log(`Servease backend running at http://localhost:${PORT}`);
}); 