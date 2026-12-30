import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from './models.js';

const secret = process.env.JWT_SECRET;
if (!secret) throw new Error('Add JWT_SECRET to server/.env');

const cookie = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' };

export const fail = (res, status, message) =>
  res.status(status).json({ success: false, error: { message } });

const send = (res, user) =>
  res.json({ success: true, data: { name: user.name, email: user.email } });

const login = (res, user) => {
  const token = jwt.sign({ id: user.id }, secret, { expiresIn: '7d' });
  res.cookie('token', token, { ...cookie, maxAge: 7 * 24 * 60 * 60 * 1000 });
  send(res, user);
};

// Blocks requests that don't have a valid login cookie
export function requireAuth(req, res, next) {
  try {
    req.userId = jwt.verify(req.cookies.token, secret).id;
    next();
  } catch {
    fail(res, 401, 'Please log in');
  }
}

export const auth = Router();

auth.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (typeof password !== 'string' || password.length < 8) {
    return fail(res, 400, 'Password needs 8 or more characters');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  login(res, await User.create({ name, email, passwordHash }));
});

auth.post('/login', async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  const ok = user && await bcrypt.compare(String(req.body.password), user.passwordHash);
  if (!ok) return fail(res, 401, 'Wrong email or password');
  login(res, user);
});

auth.post('/logout', (req, res) => res.clearCookie('token', cookie).json({ success: true }));

auth.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  user ? send(res, user) : fail(res, 401, 'Please log in');
});