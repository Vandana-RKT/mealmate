import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { api, day, monday, input, button, card } from '../api';

const when = (date) =>
  new Date(date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export default function Prep() {
  const [tasks, setTasks] = useState([]);
  const [meals, setMeals] = useState([]);
  const load = () => api.get('/tasks').then(setTasks);

  useEffect(() => {
    load();
    // Meals from this week and next week, to link tasks to
    Promise.all([0, 1].map((n) => api.get(`/meals/${day(monday(n))}`)))
      .then((weeks) => setMeals(weeks.flat()));
  }, []);

  const add = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = Object.fromEntries(new FormData(form));
    data.dueAt = new Date(data.dueAt).toISOString(); // your local time, stored as UTC
    await api.post('/tasks', data);
    form.reset();
    load();
  };

  const toggle = (t) => api.put(`/tasks/${t._id}`, { completed: !t.completed }).then(load);
  const remove = (t) => api.delete(`/tasks/${t._id}`).then(load);

  const list = (title, items) => (
    <section className={card}>
      <h2 className="pb-2 text-lg font-semibold">{title}</h2>
      {!items.length && <p className="opacity-60">Nothing here.</p>}
      {items.map((t) => (
        <div key={t._id} className="flex items-center gap-3 border-t border-sage/10 py-3">
          <input type="checkbox" className="h-5 w-5" checked={t.completed}
            onChange={() => toggle(t)} aria-label={`Complete ${t.title}`} />
          <div className="flex-1">
            <p className={t.completed ? 'line-through opacity-50' : 'font-medium'}>{t.title}</p>
            <p className={`text-sm ${!t.completed && new Date(t.dueAt) < new Date() ? 'text-orange' : 'opacity-60'}`}>
              {when(t.dueAt)}
              {t.meal?.recipe ? ` for ${t.meal.recipe.title}` : ''}
            </p>
          </div>
          <button onClick={() => remove(t)} aria-label="Delete task" className="text-orange">
            <Trash2 size={18} />
          </button>
        </div>
      ))}
    </section>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-3xl font-bold">Preparation</h1>

      <form onSubmit={add} className={`${card} grid gap-3 md:grid-cols-2`}>
        <input name="title" placeholder="Task, e.g. Soak chickpeas" required
          className={`${input} md:col-span-2`} />
        <input name="dueAt" type="datetime-local" required aria-label="Date and time" className={input} />
        <select name="meal" aria-label="Link to a meal" className={input}>
          <option value="">No linked meal</option>
          {meals.map((m) => (
            <option key={m._id} value={m._id}>
              {m.date} {m.slot}: {m.recipe?.title}
            </option>
          ))}
        </select>
        <button className={`${button} md:col-span-2`}>Add task</button>
      </form>

      {list('Upcoming', tasks.filter((t) => !t.completed))}
      {list('Completed', tasks.filter((t) => t.completed))}
    </div>
  );
}