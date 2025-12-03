/* Simple auth API for the auth microfrontend */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const port = process.env.PORT || 4005;
const jwtSecret = process.env.JWT_SECRET || 'dev-secret';
const tokenTtl = process.env.JWT_TTL || '1h';

app.use(cors());
app.use(express.json());

const users = new Map([
  ['demo@example.com', { email: 'demo@example.com', username: 'demo', password: 'password123' }],
]);

const issueToken = (payload) =>
  jwt.sign(payload, jwtSecret, {
    expiresIn: tokenTtl,
    issuer: 'auth-backend',
  });

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const [, token] = authHeader.split(' ');
  if (!token) {
    return res.status(401).send('Missing bearer token');
  }
  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(401).send('Invalid or expired token');
  }
};

app.get('/api/auth/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).send('Email and password are required');
  }

  const user = users.get(email);
  const isValid = user && user.password === password;
  if (!isValid) {
    return res.status(401).send('Invalid credentials');
  }

  const token = issueToken({ sub: email, email, username: user.username });
  return res.json({ token, user });
});

app.post('/api/auth/signup', (req, res) => {
  const { email, password, username } = req.body || {};
  if (!email || !password || !username) {
    return res.status(400).send('Email, username, and password are required');
  }
  if (users.has(email)) {
    return res.status(409).send('User already exists');
  }
  users.set(email, { email, username, password });
  const token = issueToken({ sub: email, email, username });
  return res.json({ token, user: { email, username } });
});

app.get('/api/auth/profile', authMiddleware, (req, res) => {
  return res.json({ user: req.user });
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Auth backend listening on http://localhost:${port}`);
});
