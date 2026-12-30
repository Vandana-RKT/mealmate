import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api, day, monday, card } from '../api';

export default function Dashboard({ name }) {
  const [data, setData] = useState();

  useEffect(() => {
    api.get('/history/dashboard', { params: { today: day(new Date()), weekStart: day(monday()) } })
      .then(setData);
  }, []);

  if (!data) return <p>Loading...</p>;

  const stats = [
    ['Saved recipes', data.recipes, '/recipes'],
    ['Favourites', data.favourites, '/recipes'],
    ['Groceries to buy', data.pending, '/grocery'],
    ['Times cooked', data.cooked, '/recipes'],
  ];
  const week = data.week.map((d) => ({
    ...d,
    label: new Date(`${d.date}T00:00`).toLocaleDateString('en-IN', { weekday: 'short' }),
  }));
  const mealText = (m) => `${m.slot}: ${m.recipe?.title ?? 'Deleted recipe'}`;

  const panel = (title, items, empty) => (
    <section className={card}>
      <h2 className="pb-2 text-lg font-semibold">{title}</h2>
      {!items.length && <p className="opacity-60">{empty}</p>}
      {items.map(([key, text, detail]) => (
        <div key={key} className="border-t border-sage/10 py-2">
          <p className="capitalize">{text}</p>
          {detail && <p className="text-sm opacity-60">{detail}</p>}
        </div>
      ))}
    </section>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-3xl font-bold">Welcome, {name}</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([label, value, to]) => (
          <Link key={label} to={to} className={card}>
            <p className="text-3xl font-bold text-orange">{value}</p>
            <p>{label}</p>
          </Link>
        ))}
      </div>

      <section className={card}>
        <h2 className="pb-3 text-lg font-semibold">Meals planned this week</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={week}>
            <XAxis dataKey="label" />
            <YAxis allowDecimals={false} width={30} />
            <Tooltip />
            <Bar dataKey="meals" fill="#5f7d5a" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {panel("Today's meals", data.todayMeals.map((m) => [m._id, mealText(m)]),
          'Nothing planned today.')}
        {panel('Upcoming cooking', data.upcomingMeals.map((m) => [m._id, mealText(m), m.date]),
          'No upcoming meals.')}
        {panel('Preparation tasks',
          data.tasks.map((t) => [t._id, t.title, new Date(t.dueAt).toLocaleString('en-IN')]),
          'No pending tasks.')}
        {panel('Recently cooked',
          data.recent.map((h) => [h._id, h.recipeTitle, new Date(h.createdAt).toLocaleString('en-IN')]),
          'Finish a recipe in cooking mode to see it here.')}
      </div>
    </div>
  );
}