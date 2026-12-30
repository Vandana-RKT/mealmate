import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, notify, button, card } from '../api';

export default function Cooking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/recipes').then((list) => setRecipe(list.find((r) => r._id === id) ?? null));
  }, [id]);

  if (recipe === undefined) return <p>Loading...</p>;
  if (!recipe) return <p>Recipe not found.</p>;

  const total = recipe.steps.length;
  const toggle = () =>
    setDone(done.includes(step) ? done.filter((n) => n !== step) : [...done, step]);

  const finish = async () => {
    setSaving(true);
    try {
      await api.post('/history', { recipe: id });
      notify('Saved to your cooking history');
      navigate('/dashboard');
    } catch {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-2xl font-bold text-sage">{recipe.title}</h1>

      <section className={card}>
        <h2 className="font-bold">Ingredients{recipe.servings ? ` (serves ${recipe.servings})` : ''}</h2>
        {recipe.ingredients.map((i) => (
          <label key={i._id} className="flex gap-2 py-1">
            <input type="checkbox" />
            {i.quantity || ''} {i.unit} {i.name}
          </label>
        ))}
      </section>

      <section className={card}>
        {total ? (
          <>
            <p className="text-sage">Step {step + 1} of {total}</p>
            <p className="my-4 text-xl">{recipe.steps[step]}</p>
            <label className="flex gap-2">
              <input type="checkbox" checked={done.includes(step)} onChange={toggle} />
              Step completed
            </label>
            <div className="mt-4 flex justify-between">
              <button className={`${button} disabled:opacity-40`} disabled={step === 0}
                onClick={() => setStep(step - 1)}>Previous</button>
              <button className={`${button} disabled:opacity-40`} disabled={step === total - 1}
                onClick={() => setStep(step + 1)}>Next</button>
            </div>
          </>
        ) : (
          <p>This recipe has no steps yet.</p>
        )}
      </section>

      {recipe.notes && (
        <section className={card}>
          <h2 className="font-bold">Notes</h2>
          <p className="whitespace-pre-line">{recipe.notes}</p>
        </section>
      )}

      <button className={`${button} w-full`} disabled={saving} onClick={finish}>
        Finish cooking
      </button>
    </div>
  );
}