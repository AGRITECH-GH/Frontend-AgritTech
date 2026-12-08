import Skeleton from "@/components/ui/skeleton";
import { countChildren, sortCategoriesById } from "@/lib/adminCategories";
import { getCategoryId } from "@/lib/categories";

const HEADINGS = ["#", "Name", "Description", "Children", "Actions"];

const SkeletonRows = () =>
  [...Array(5)].map((_, idx) => (
    <tr key={`categories-skeleton-${idx}`}>
      <td className="px-4 py-3">
        <Skeleton className="h-4 w-6" />
      </td>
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

/** Every category with its description, subcategory count and an Edit button. */
export default function CategoriesTable({ categories, loading, onEdit }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border/50">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="border-b border-border bg-surface/60">
          <tr>
            {HEADINGS.map((heading) => (
              <th key={heading} className="px-4 py-3 text-left font-medium text-foreground">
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
              <td
                colSpan={5}
                className="px-4 py-8 text-center text-muted"
              >
                No categories found.
              </td>
            </tr>
          ) : (
            sortCategoriesById(categories).map((category, index) => (
              <tr
                key={getCategoryId(category) || index}
                className="border-b border-border/40"
              >
                <td className="px-4 py-3 text-foreground/80">
                  {index + 1}
                </td>
                <td className="px-4 py-3 text-foreground">
                  {category.name || "-"}
                </td>
                <td className="px-4 py-3 text-foreground/80">
                  {category.description || "-"}
                </td>
                <td className="px-4 py-3 text-foreground/80">
                  {countChildren(category)}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onEdit(category)}
                    disabled={!getCategoryId(category)}
                    className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface/70 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
