import { Router } from 'express';
import { Recipe, Meal, Grocery } from './models.js';
import { buildItems } from './grocery.js';
import { fail } from './auth.js';

export const api = Router();
const ok = (res, data) => res.json({ success: true, data });
const fields = ['title', 'description', 'category', 'cuisine', 'notes', 'sourceUrl',
  'prepMinutes', 'cookMinutes', 'servings', 'isFavourite', 'ingredients', 'steps'];
const pick = (body) =>
  Object.fromEntries(fields.filter((f) => f in body).map((f) => [f, body[f]]));
const mine = (req) => ({ _id: req.params.id, owner: req.userId });

api.get('/recipes', async (req, res) => {
  const q = String(req.query.q ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  ok(res, await Recipe.find({ owner: req.userId, title: new RegExp(q, 'i') }).sort('-createdAt'));
});
api.post('/recipes', async (req, res) =>
  ok(res, await Recipe.create({ ...pick(req.body), owner: req.userId })));
api.put('/recipes/:id', async (req, res) => {
  const recipe = await Recipe.findOneAndUpdate(mine(req), pick(req.body),
    { returnDocument: 'after', runValidators: true });
  recipe ? ok(res, recipe) : fail(res, 404, 'Recipe not found');
});
api.delete('/recipes/:id', async (req, res) => {
  const recipe = await Recipe.findOneAndDelete(mine(req));
  if (!recipe) return fail(res, 404, 'Recipe not found');
  await Meal.deleteMany({ owner: req.userId, recipe: recipe._id });
  ok(res, null);
});

const week = (req, start) => {
  const end = new Date(`${start}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 6);
  const range = { $gte: start, $lte: end.toISOString().slice(0, 10) };
  return Meal.find({ owner: req.userId, date: range }).populate('recipe');
};
api.get('/meals/:start', async (req, res) => ok(res, await week(req, req.params.start)));
api.post('/meals', async (req, res) => {
  const { date, slot, recipe } = req.body;
  const owns = await Recipe.exists({ _id: recipe, owner: req.userId });
  if (!owns) return fail(res, 404, 'Recipe not found');
  ok(res, await Meal.create({ date, slot, recipe, owner: req.userId }));
});
api.delete('/meals/:id', async (req, res) => ok(res, await Meal.findOneAndDelete(mine(req))));

const list = async (req) => {
  const where = { owner: req.userId, weekStart: req.params.start };
  return await Grocery.findOne(where) ?? new Grocery(where);
};
api.get('/grocery/:start', async (req, res) => ok(res, await list(req)));
api.post('/grocery/:start/generate', async (req, res) => {
  const doc = await list(req);
  const meals = await week(req, req.params.start);
  doc.items = buildItems(meals, doc.toObject().items, Number(req.body?.people) || 0);
  ok(res, await doc.save());
});
api.post('/grocery/:start/items', async (req, res) => {
  const doc = await list(req);
  doc.items.push({ name: req.body.name, category: 'Added by you', custom: true });
  ok(res, await doc.save());
});
api.patch('/grocery/:start/items/:itemId', async (req, res) => {
  const doc = await list(req);
  const item = doc.items.id(req.params.itemId);
  if (!item) return fail(res, 404, 'Item not found');
  for (const f of ['bought', 'removed']) if (f in req.body) item[f] = req.body[f];
  ok(res, await doc.save());
});