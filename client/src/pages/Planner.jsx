import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { api, day, monday, card } from '../api';

// Each meal type has its own colour
const slots = [
  { name: 'breakfast', color: 'border-amber-400 bg-amber-50' },
  { name: 'lunch', color: 'border-green-500 bg-green-50' },
  { name: 'dinner', color: 'border-orange-400 bg-orange-50' },
  { name: 'snack', color: 'border-rose-400 bg-rose-50' },
];
const columns = 'grid grid-cols-[90px_repeat(7,minmax(130px,1fr))] gap-1';

export default function Planner() {
  const [offset, setOffset] = useState(0); // 0 = this week, 1 = next week
  const [meals, setMeals] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const start = day(monday(offset));
  const load = () => api.get(`/meals/${start}`).then(setMeals);
  useEffect(() => { load(); }, [start]);
  useEffect(() => { api.get('/recipes').then(setRecipes); }, []);

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = monday(offset);
    d.setDate(d.getDate() + i);
    return d;
  });
  const today = day(new Date());
  const planned = new Set(meals.map((m) => `${m.date}-${m.slot}`)).size;
  const short = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Meal Plan</h1>
          <p className="opacity-70">{planned} of 28 meal slots planned</p>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-white p-2 shadow-sm">
          <button onClick={() => setOffset(offset - 1)} aria-label="Previous week"><ChevronLeft /></button>
          <b>{short(dates[0])} - {short(dates[6])}</b>
          <button onClick={() => setOffset(offset + 1)} aria-label="Next week"><ChevronRight /></button>
        </div>
      </header>

      {!recipes.length && (
        <p className={card}>Save a recipe first. <Link to="/recipes" className="underline">Add one</Link></p>
      )}

      <div className={`${card} overflow-x-auto`}>
        <div className={`${columns} min-w-[1000px]`}>
          <div />
          {dates.map((d) => (
            <div key={day(d)}
              className={`rounded-lg p-2 text-center ${day(d) === today ? 'bg-sage text-white' : ''}`}>
              <b>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</b>
              <p className="text-sm">{short(d)}</p>
            </div>
          ))}

          {slots.map(({ name, color }) => (
            <Fragment key={name}>
              <div className="self-center text-sm font-semibold capitalize">{name}</div>
              {dates.map((d) => (
                <div key={day(d)} className={`min-h-28 space-y-1 rounded-lg border-l-4 p-2 ${color}`}>
                  {meals.filter((m) => m.date === day(d) && m.slot === name).map((m) => (
                    <div key={m._id} className="flex items-start justify-between gap-1 rounded-lg bg-white p-2 text-sm shadow-sm">
                      <Link to={`/cook/${m.recipe?._id}`} className="font-medium">{m.recipe?.title}</Link>
                      <button onClick={() => api.delete(`/meals/${m._id}`).then(load)}
                        aria-label="Remove meal" className="text-orange"><X size={14} /></button>
                    </div>
                  ))}
                  <select value="" aria-label={`Add ${name} on ${short(d)}`}
                    className="w-full rounded-lg bg-white/70 p-1 text-sm"
                    onChange={(e) =>
                      api.post('/meals', { date: day(d), slot: name, recipe: e.target.value }).then(load)}>
                    <option value="" disabled>+ Add</option>
                    {recipes.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
                  </select>
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}