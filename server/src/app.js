import express from 'express';
import cookieParser from 'cookie-parser';
import { auth, requireAuth, fail } from './auth.js';
import { api } from './routes.js';
import { history } from './history.js';
import { tasks } from './tasks.js';
import { photos } from './photos.js';

export const app = express();
app.use(express.json(), cookieParser());

app.get('/api/health', (req, res) => res.json({ success: true }));
app.use('/api/auth', auth);
app.use('/api/history', requireAuth, history);
app.use('/api/tasks', requireAuth, tasks);
app.use('/api/photos', requireAuth, photos);
app.use('/api', requireAuth, api);

app.use((err, req, res, next) => {
  if (err.code === 11000) return fail(res, 409, 'That already exists');
  if (err.name === 'MulterError') return fail(res, 400, 'Image must be 5 MB or smaller');
  if (['ValidationError', 'CastError'].includes(err.name)) return fail(res, 400, err.message);
  console.error(err);
  fail(res, 500, 'Something went wrong');
});