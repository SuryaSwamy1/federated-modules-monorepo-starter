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

  // Demo validation: accept one hard-coded user
  const isValid = email === 'demo@example.com' && password === 'password123';
  if (!isValid) {
    return res.status(401).send('Invalid credentials');
  }

  const user = {
    email,
    name: 'Demo User',
    role: 'user',
  };

  const token = issueToken({ sub: email, ...user });
  return res.json({ token, user });
});

app.get('/api/auth/profile', authMiddleware, (req, res) => {
  return res.json({ user: req.user });
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Auth backend listening on http://localhost:${port}`);
});
