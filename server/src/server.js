import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { app } from './app.js';
import { startReminders } from './reminders.js';

try {
  await connectDB();
  startReminders();
  app.listen(env.port, () => console.log(`API on http://localhost:${env.port}`));
} catch (error) {
  console.error('Startup failed:', error.message);
  process.exit(1);
}