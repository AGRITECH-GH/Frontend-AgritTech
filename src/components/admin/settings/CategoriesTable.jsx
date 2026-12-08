import Skeleton from "@/components/ui/skeleton";
import CategoryIcon from "@/components/categories/CategoryIcon";
import { countChildren } from "@/lib/adminCategories";
import { flattenCategories, getCategoryId } from "@/lib/categories";

const HEADINGS = ["Name", "Description", "Subcategories", "Actions"];

const SkeletonRows = () =>
  [...Array(5)].map((_, idx) => (
    <tr key={`categories-skeleton-${idx}`}>
      <td className="px-4 py-3">
        <Skeleton className="h-4 w-28" />
      </td>
      <td className="px-4 py-3">
        <Skeleton className="h-4 w-44" />
      </td>
      <td className="px-4 py-3">
        <Skeleton className="h-4 w-8" />
      </td>
      <td className="px-4 py-3">
        <Skeleton className="h-8 w-16 rounded-lg" />
      </td>
    </tr>
  ));

/**
 * Every category sorted by name, each followed by its subcategories,
 * indented. Each row has its icon, description and an Edit button.
 */
export default function CategoriesTable({ categories, loading, onEdit }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border/50">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="border-b border-border bg-surface/60">
          <tr>
            {HEADINGS.map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 text-left font-medium text-foreground">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <SkeletonRows />
          ) : categories.length === 0 ? (
            <tr>
              <td colSpan={HEADINGS.length} className="px-4 py-8 text-center text-muted">
                No categories yet. Create one so sellers can list products under it.
              </td>
            </tr>
          ) : (
            flattenCategories(categories).map(({ category, depth, parent }, index) => {
              const name = category?.name || "Unnamed category";
              return (
                <tr
                  key={getCategoryId(category) || index}
                  className={`border-b border-border/40 ${depth ? "bg-surface/30" : ""}`}
                >
                  <th scope="row" className="px-4 py-3 text-left font-normal text-foreground">
                    <span className={`flex items-center gap-2 ${depth ? "pl-6" : "font-medium"}`}>
                      {depth > 0 && (
                        <span aria-hidden="true" className="text-muted">
                          ↳
                        </span>
                      )}
                      <CategoryIcon category={category} />
                      <span>{name}</span>
                      {depth > 0 && <span className="sr-only">, subcategory of {parent?.name}</span>}
                    </span>
                  </th>
                  <td className="px-4 py-3 text-foreground/80">{category?.description || "-"}</td>
                  <td className="px-4 py-3 text-foreground/80">{depth ? "-" : countChildren(category)}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => onEdit(category, parent)}
                      disabled={!getCategoryId(category)}
                      aria-label={`Edit ${name}`}
                      className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface/70 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
