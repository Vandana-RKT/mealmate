import { useEffect, useState } from 'react';
import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { AlarmClock, Bookmark, CalendarDays, LayoutDashboard, LogOut, ShoppingBag } from 'lucide-react';
import { api, input, button, card } from './api';
import Dashboard from './pages/Dashboard';
import Recipes from './pages/Recipes';
import Planner from './pages/Planner';
import Grocery from './pages/Grocery';
import Cooking from './pages/Cooking';
import Prep from './pages/Prep';

const menu = [
  { to: '/dashboard', label: 'Home', Icon: LayoutDashboard },
  { to: '/recipes', label: 'Recipes', Icon: Bookmark },
  { to: '/planner', label: 'Planner', Icon: CalendarDays },
  { to: '/grocery', label: 'Grocery', Icon: ShoppingBag },
  { to: '/prep', label: 'Prep', Icon: AlarmClock },
];

function Login({ onLogin }) {
  const [isNew, setNew] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    onLogin(await api.post(isNew ? '/auth/register' : '/auth/login', body));
  };
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className={`${card} w-full max-w-sm space-y-3`}>
        <h1 className="text-3xl font-bold text-sage">MealMate</h1>
        {isNew && <input name="name" placeholder="Name" required className={input} />}
        <input name="email" type="email" placeholder="Email" required className={input} />
        <input name="password" type="password" placeholder="Password"
          required minLength={8} className={input} />
        <button className={`${button} w-full`}>{isNew ? 'Create account' : 'Log in'}</button>
        <button type="button" onClick={() => setNew(!isNew)} className="w-full text-sm underline">
          {isNew ? 'I already have an account' : 'Create a new account'}
        </button>
      </form>
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState();
  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((r) => setUser(r.data ?? null))
      .catch(() => setUser(null));
  }, []);

  if (user === undefined) return <p className="p-6">Loading...</p>;
  if (!user) return <Login onLogin={setUser} />;

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };
  const link = ({ isActive }) =>
    `flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs md:flex-row md:gap-3 md:px-3 md:py-3 md:text-base
     ${isActive ? 'bg-orange/15 font-semibold text-orange' : ''}`;

  return (
    <BrowserRouter>
      <div className="min-h-screen md:flex">
        <aside className="fixed inset-x-0 bottom-0 z-10 bg-white p-2 shadow
          md:sticky md:top-0 md:flex md:h-screen md:w-64 md:flex-col md:p-5">
          <b className="mb-8 hidden text-2xl text-sage md:block">MealMate</b>
          <nav className="flex justify-around md:flex-col md:gap-2">
            {menu.map(({ to, label, Icon }) => (
              <NavLink key={to} to={to} className={link}><Icon size={20} /> {label}</NavLink>
            ))}
            <button onClick={logout}
              className="flex flex-col items-center gap-1 px-2 py-2 text-xs md:mt-6 md:flex-row md:gap-3 md:px-3 md:text-base">
              <LogOut size={20} /> Log out
            </button>
          </nav>
        </aside>
        <main className="min-w-0 flex-1 p-4 pb-24 md:p-8">
          <Routes>
            <Route path="/dashboard" element={<Dashboard name={user.name} />} />
            <Route path="/recipes" element={<Recipes />} />
            <Route path="/planner" element={<Planner />} />
            <Route path="/grocery" element={<Grocery />} />
            <Route path="/prep" element={<Prep />} />
            <Route path="/cook/:id" element={<Cooking />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}