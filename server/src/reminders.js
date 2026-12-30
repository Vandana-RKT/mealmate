import cron from 'node-cron';
import nodemailer from 'nodemailer';
import { Task } from './tasks.js';
import { User } from './models.js';

async function sendDueReminders(transport) {
  const now = Date.now();
  // Due within 30 minutes, or missed during the last day
  const filter = {
    completed: false,
    reminderSentAt: null,
    dueAt: { $gte: new Date(now - 24 * 60 * 60 * 1000), $lte: new Date(now + 30 * 60 * 1000) },
  };

  for (const found of await Task.find(filter)) {
    // Mark it first, so two checks can't send the same email
    const task = await Task.findOneAndUpdate({ ...filter, _id: found._id },
      { reminderSentAt: new Date() });
    if (!task) continue;

    try {
      const user = await User.findById(task.owner);
      if (!user) continue;
      const time = task.dueAt.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short',
      });
      await transport.sendMail({
        from: `MealMate <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: `Reminder: ${task.title}`,
        text: `Hi ${user.name},\n\n${task.title} is due at ${time}.\n\nMealMate`,
      });
      console.log('Reminder sent:', task.title);
    } catch (error) {
      console.error('Reminder failed:', error.message);
      await Task.updateOne({ _id: task._id }, { reminderSentAt: null }); // try again later
    }
  }
}

export function startReminders() {
  const { EMAIL_USER, EMAIL_PASS } = process.env;
  if (!EMAIL_USER || !EMAIL_PASS) {
    console.log('Email reminders are off: add EMAIL_USER and EMAIL_PASS to .env');
    return;
  }
  const transport = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
  });
  cron.schedule('* * * * *', () =>
    sendDueReminders(transport).catch((error) => console.error(error.message)));
  console.log('Email reminders are on');
}