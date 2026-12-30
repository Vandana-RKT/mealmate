// Units in the same family convert to one base unit. Weight and volume never mix.
const units = {
  g: ['g', 1], kg: ['g', 1000],
  ml: ['ml', 1], l: ['ml', 1000], tsp: ['ml', 5], tbsp: ['ml', 15], cup: ['ml', 240],
};

export function buildItems(meals, oldItems = [], people = 0) {
  const wanted = new Map();

  for (const { recipe } of meals) {
    // Scale only when we know both numbers
    const scale = people && recipe?.servings ? people / recipe.servings : 1;
    for (const ing of recipe?.ingredients ?? []) {
      const raw = (ing.unit || '').toLowerCase();
      const [unit, factor] = units[raw] ?? [raw, 1];
      const key = `${ing.name.toLowerCase()}|${unit}`;
      const item = wanted.get(key)
        ?? { key, name: ing.name, unit, quantity: 0, category: ing.category || 'Other' };
      item.quantity += (ing.quantity || 0) * factor * scale;
      wanted.set(key, item);
    }
  }

  const old = new Map(oldItems.filter((i) => !i.custom).map((i) => [i.key, i]));
  const generated = [...wanted.values()].map((item) => {
    const before = old.get(item.key);
    const quantity = Math.round(item.quantity * 100) / 100;
    return {
      ...item,
      quantity,
      removed: before?.removed ?? false,
      bought: Boolean(before?.bought) && quantity <= before.quantity,
    };
  });

  return [...generated, ...oldItems.filter((i) => i.custom)];
}