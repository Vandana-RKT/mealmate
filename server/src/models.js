import mongoose from 'mongoose';
import cloudinary from './cloudinary.js';
const { Schema, model } = mongoose;

const owner = { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true };
const text = { type: String, trim: true, default: '' };
const need = { type: String, trim: true, required: true };

export const User = model('User', new Schema({
  name: need,
  email: { ...need, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
}));

const recipe = new Schema({
  owner, title: need, description: text, category: text, cuisine: text,
  notes: text, sourceUrl: text, prepMinutes: Number, cookMinutes: Number,
  servings: { type: Number, min: 1 },
  imageUrl: text, imageId: text,
  isFavourite: { type: Boolean, default: false },
  ingredients: [{ name: need, quantity: { type: Number, min: 0 }, unit: text, category: text }],
  steps: [String],
}, { timestamps: true });

recipe.post('findOneAndDelete', async (doc) => {
  if (doc?.imageId) await cloudinary.uploader.destroy(doc.imageId).catch(console.error);
});
export const Recipe = model('Recipe', recipe);

export const Meal = model('Meal', new Schema({
  owner,
  date: need,
  slot: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'], required: true },
  recipe: { type: Schema.Types.ObjectId, ref: 'Recipe', required: true },
}));

const grocery = new Schema({
  owner,
  weekStart: need,
  items: [{ key: String, name: need, quantity: Number, unit: text, category: text,
    custom: Boolean, bought: Boolean, removed: Boolean }],
});
grocery.index({ owner: 1, weekStart: 1 }, { unique: true });
export const Grocery = model('Grocery', grocery);