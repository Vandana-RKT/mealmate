import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { api, day, monday, input, button, card } from '../api';

export default function Grocery() {
  const [offset, setOffset] = useState(0);
  const [items, setItems] = useState([]);
  const [people, setPeople] = useState(2);
  const start = monday(offset);
  const url = `/grocery/${day(start)}`;
  const update = (request) => request.then((list) => setItems(list.items));
  useEffect(() => {
    setItems([]);
    update(api.get(url));
  }, [url]);

  const shown = items.filter((i) => !i.removed);
  const bought = shown.filter((i) => i.bought).length;
  const percent = shown.length ? (bought / shown.length) * 100 : 0;
  const change = (item, values) => update(api.patch(`${url}/items/${item._id}`, values));
  const add = (e) => {
    e.preventDefault();
    const form = e.target;
    update(api.post(`${url}/items`, { name: form.name.value })).then(() => form.reset());
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Grocery List</h1>
        <div className="flex items-center gap-3 rounded-xl bg-white p-2 shadow-sm">
          <button onClick={() => setOffset(offset - 1)} aria-label="Previous week"><ChevronLeft /></button>
          <b>Week of {start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</b>
          <button onClick={() => setOffset(offset + 1)} aria-label="Next week"><ChevronRight /></button>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2">Cooking for
          <input type="number" min="1" value={people} className={`${input} w-20`}
            onChange={(e) => setPeople(e.target.value)} />
          people
        </label>
        <button className={button} onClick={() => update(api.post(`${url}/generate`, { people }))}>
          Generate from meal plan
        </button>
      </div>

      <form onSubmit={add} className="flex gap-2">
        <input name="name" placeholder="Quick add an item" required className={input} />
        <button className={button}>Add</button>
      </form>

      <div className={card}>
        <p className="pb-2">Bought <b>{bought} of {shown.length}</b> items</p>
        <div className="h-3 overflow-hidden rounded-full bg-sage/15">
          <div className="h-full bg-sage transition-all" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {!shown.length && <p className={card}>Your list is empty. Plan some meals, then generate it.</p>}

      {[...new Set(shown.map((i) => i.category))].map((category) => (
        <section key={category} className={card}>
          <h2 className="font-bold text-sage">{category}</h2>
          {shown.filter((i) => i.category === category).map((i) => (
            <div key={i._id} className="flex items-center justify-between py-2">
              <label className={`flex flex-1 items-center gap-3 ${i.bought ? 'line-through opacity-50' : ''}`}>
                <input type="checkbox" className="h-5 w-5" checked={Boolean(i.bought)}
                  onChange={() => change(i, { bought: !i.bought })} />
                {i.name} {i.quantity ? `${i.quantity} ${i.unit}` : ''}
              </label>
              <button onClick={() => change(i, { removed: true })}
                aria-label={`Remove ${i.name}`} className="text-orange"><X size={18} /></button>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}