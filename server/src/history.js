import { Router } from 'express';
import mongoose from 'mongoose';
import { Recipe, Meal, Grocery } from './models.js';
import { Task } from './tasks.js';
import { fail } from './auth.js';

const { Schema, model } = mongoose;

const CookingHistory = model('CookingHistory', new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  recipe: { type: Schema.Types.ObjectId, ref: 'Recipe', required: true },
  recipeTitle: String,
}, { timestamps: true }));

export const history = Router();
const ok = (res, data) => res.json({ success: true, data });
const addDays = (date, n) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

history.get('/dashboard', async (req, res) => {
  const owner = req.userId;
  const today = String(req.query.today);
  const weekStart = String(req.query.weekStart);
  const weekEnd = addDays(weekStart, 6);
  const nextWeek = addDays(today, 6);

  const [recipes, favourites, cooked, meals, tasks, grocery, recent] = await Promise.all([
    Recipe.countDocuments({ owner }),
    Recipe.countDocuments({ owner, isFavourite: true }),
    CookingHistory.countDocuments({ owner }),
    Meal.find({ owner, date: { $gte: weekStart, $lte: nextWeek } })
      .sort('date').populate('recipe', 'title'),
    Task.find({ owner, completed: false }).sort('dueAt').limit(5),
    Grocery.findOne({ owner, weekStart }),
    CookingHistory.find({ owner }).sort('-createdAt').limit(5),
  ]);

  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart, i);
    return { date, meals: meals.filter((m) => m.date === date).length };
  });

  ok(res, {
    recipes, favourites, cooked, tasks, recent,
    week: week.filter((d) => d.date <= weekEnd),
    todayMeals: meals.filter((m) => m.date === today),
    upcomingMeals: meals.filter((m) => m.date > today),
    pending: grocery?.items.filter((i) => !i.bought && !i.removed).length ?? 0,
  });
});

history.post('/', async (req, res) => {
  const recipe = await Recipe.findOne({ _id: req.body.recipe, owner: req.userId });
  if (!recipe) return fail(res, 404, 'Recipe not found');
  ok(res, await CookingHistory.create({
    owner: req.userId, recipe: recipe._id, recipeTitle: recipe.title,
  }));
});