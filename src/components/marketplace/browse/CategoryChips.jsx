import CategoryIcon from "@/components/categories/CategoryIcon";
import { getCategoryId, sortCategoriesByName } from "@/lib/categories";

const chipClass = (pressed) =>
  `inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 ${
    pressed
      ? "border-primary bg-primary text-white"
      : "border-border bg-white text-foreground hover:border-primary/60 hover:bg-emerald-50"
  }`;

/**
 * A row of top-level categories, with their icons, to browse by in one tap.
 * Choosing one applies it straight away; the filter panel offers the
 * subcategories too.
 */
export default function CategoryChips({ categories, selected, onSelect }) {
  const topLevel = sortCategoriesByName(categories).filter((category) => getCategoryId(category));
  if (topLevel.length === 0) return null;

  return (
    <nav aria-label="Browse by category" className="mx-auto mt-6 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        <li>
          <button type="button" aria-pressed={!selected} onClick={() => onSelect("")} className={chipClass(!selected)}>
            All
          </button>
        </li>
        {topLevel.map((category) => {
          const id = getCategoryId(category);
          return (
            <li key={id}>
              <button
                type="button"
                aria-pressed={selected === id}
                onClick={() => onSelect(selected === id ? "" : id)}
                className={chipClass(selected === id)}
              >
                <CategoryIcon category={category} />
                {category.name}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
