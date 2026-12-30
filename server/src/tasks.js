import { Router } from 'express';
import mongoose from 'mongoose';
import { Meal } from './models.js';
import { fail } from './auth.js';

const { Schema, model } = mongoose;

export const Task = model('PreparationTask', new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, trim: true, required: true },
  dueAt: { type: Date, required: true },
  meal: { type: Schema.Types.ObjectId, ref: 'Meal' }, // optional link to a planned meal
  completed: { type: Boolean, default: false },
  reminderSentAt: Date, // stays empty until the email is sent
}, { timestamps: true }));

export const tasks = Router();
const ok = (res, data) => res.json({ success: true, data });

// Copy only allowed fields from the request
const pick = (body) => Object.fromEntries(
  ['title', 'dueAt', 'meal', 'completed']
    .filter((f) => f in body)
    .map((f) => [f, body[f] === '' && f === 'meal' ? null : body[f]]),
);

// You can only link a task to your own meal
const validMeal = async (req, meal) => !meal || await Meal.exists({ _id: meal, owner: req.userId });

tasks.get('/', async (req, res) => {
  const list = await Task.find({ owner: req.userId })
    .sort('dueAt')
    .populate({ path: 'meal', populate: { path: 'recipe', select: 'title' } });
  ok(res, list);
});

tasks.post('/', async (req, res) => {
  const data = pick(req.body);
  if (!await validMeal(req, data.meal)) return fail(res, 404, 'Meal not found');
  ok(res, await Task.create({ ...data, owner: req.userId }));
});

tasks.put('/:id', async (req, res) => {
  const data = pick(req.body);
  if (!await validMeal(req, data.meal)) return fail(res, 404, 'Meal not found');
  if (data.dueAt) data.reminderSentAt = null; // new time, so remind again
  const task = await Task.findOneAndUpdate({ _id: req.params.id, owner: req.userId }, data,
    { returnDocument: 'after', runValidators: true });
  task ? ok(res, task) : fail(res, 404, 'Task not found');
});

tasks.delete('/:id', async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.userId });
  task ? ok(res, null) : fail(res, 404, 'Task not found');
});