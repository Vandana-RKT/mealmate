import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ChefHat, Pencil, Plus, Trash2 } from 'lucide-react';
import { api, input, button, card } from '../api';

const categories = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack'];
const tabs = ['All', ...categories, 'Favourites'];
const lines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean);

// "Rice" or "200, g, rice, Grains"
const toIngredient = (line) => {
  const parts = line.split(',').map((s) => s.trim());
  if (parts.length === 1) return { name: parts[0] };
  const [quantity, unit, name, category] = parts;
  return { quantity: Number(quantity) || 0, unit, name, category };
};
const toLine = (i) =>
  i.quantity || i.unit || i.category
    ? [i.quantity ?? 0, i.unit, i.name, i.category].join(', ')
    : i.name;

export default function Recipes() {
  const [recipes, setRecipes] = useState([]);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('All');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const load = () => api.get('/recipes', { params: { q } }).then(setRecipes);
  useEffect(() => { load(); }, [q]);

  const shown = recipes.filter((r) => {
    if (tab === 'All') return true;
    if (tab === 'Favourites') return r.isFavourite;
    return r.category === tab;
  });

  const save = async (e) => {
    e.preventDefault();
    const { photo, ...f } = Object.fromEntries(new FormData(e.target));
    f.ingredients = lines(f.ingredients).map(toIngredient);
    f.steps = lines(f.steps);
    setSaving(true);
    try {
      const saved = await (editing._id
        ? api.put(`/recipes/${editing._id}`, f)
        : api.post('/recipes', f));
      setEditing(null);
      if (photo.size) {
        const body = new FormData();
        body.append('photo', photo);
        await api.post(`/photos/${saved._id}`, body);
      }
    } finally {
      setSaving(false);
      load();
    }
  };

  const remove = async (r) => {
    if (!confirm(`Delete ${r.title} and its planned meals?`)) return;
    await api.delete(`/recipes/${r._id}`);
    load();
  };
  const favourite = (r) =>
    api.put(`/recipes/${r._id}`, { isFavourite: !r.isFavourite }).then(load);
  const edit = (r) => {
    setEditing(r);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const field = (name, label, type = 'text') => (
    <label className="block text-sm">{label}
      <input name={name} type={type} defaultValue={editing[name]}
        min={type === 'number' ? 1 : undefined} className={input} required={name === 'title'} />
    </label>
  );
  const area = (name, label, value) => (
    <label className="block text-sm md:col-span-2">{label}
      <textarea name={name} defaultValue={value} rows={4} className={input} />
    </label>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Saved Recipes</h1>
        <button onClick={() => setEditing({})}
          className="flex items-center gap-2 rounded-xl bg-orange px-5 py-3 font-semibold text-white">
          <Plus size={18} /> Add a recipe
        </button>
      </header>

      <input value={q} onChange={(e) => setQ(e.target.value)}
        placeholder="What would you like to cook?" className={`${input} max-w-md`} />

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`whitespace-nowrap rounded-full px-4 py-2 ${tab === t ? 'bg-sage text-white' : 'bg-white'}`}>
            {t}
          </button>
        ))}
      </div>

      {saving && <p className={card}>Saving, please wait...</p>}

      {editing && (
        <form key={editing._id ?? 'new'} onSubmit={save} className={`${card} grid gap-3 md:grid-cols-2`}>
          {field('title', 'Title')}
          {field('description', 'Description')}
          <label className="block text-sm">Category
            <select name="category" defaultValue={editing.category} className={input}>
              <option value="">Choose one</option>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          {field('cuisine', 'Cuisine')}
          {field('servings', 'Serves (people)', 'number')}
          {field('prepMinutes', 'Prep minutes', 'number')}
          {field('cookMinutes', 'Cook minutes', 'number')}
          {field('sourceUrl', 'Source link', 'url')}
          <label className="block text-sm">Photo (up to 5 MB)
            <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className={input} />
          </label>
          {area('ingredients', 'Ingredients, one per line: Rice  or  200, g, rice, Grains',
            editing.ingredients?.map(toLine).join('\n'))}
          {area('steps', 'Steps, one per line', editing.steps?.join('\n'))}
          {area('notes', 'Personal notes', editing.notes)}
          <div className="md:col-span-2">
            <button className={button} disabled={saving}>Save recipe</button>
            <button type="button" onClick={() => setEditing(null)} className="ml-3">Cancel</button>
          </div>
        </form>
      )}

      {!shown.length && <p className={card}>No recipes here yet.</p>}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((r) => {
          const minutes = (r.prepMinutes || 0) + (r.cookMinutes || 0);
          const info = [r.cuisine, minutes && `${minutes} mins`, r.servings && `Serves ${r.servings}`]
            .filter(Boolean).join(' | ');
          return (
            <article key={r._id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="grid h-48 place-items-center bg-sage/15">
                {r.imageUrl
                  ? <img src={r.imageUrl} alt={r.title} className="h-48 w-full object-cover" />
                  : <ChefHat size={48} className="text-sage" />}
              </div>
              <div className="space-y-2 p-4">
                <div className="flex justify-between gap-2">
                  <h2 className="text-lg font-semibold">{r.title}</h2>
                  <button onClick={() => favourite(r)} aria-label="Toggle favourite" className="text-orange">
                    <Bookmark size={20} fill={r.isFavourite ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <p className="text-sm opacity-70">{info}</p>
                {r.sourceUrl?.startsWith('http') && (
                  <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="text-sm underline">
                    View source
                  </a>
                )}
                <div className="flex items-center gap-3 pt-2">
                  <Link to={`/cook/${r._id}`} className={button}>Cook</Link>
                  <button onClick={() => edit(r)} aria-label="Edit" className="ml-auto">
                    <Pencil size={18} />
                  </button>
                  <button onClick={() => remove(r)} aria-label="Delete" className="text-orange">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}