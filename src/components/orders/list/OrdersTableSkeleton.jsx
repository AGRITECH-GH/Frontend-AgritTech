import Skeleton from "@/components/ui/skeleton";
import { HEADING_CLASS, LAST_HEADING_CLASS } from "./OrderTableColumns";

/**
 * A table of placeholder rows shaped like the orders that are loading.
 * Each column has a heading and the size of its placeholder; the last
 * column is the actions column, aligned right.
 */
export default function OrdersTableSkeleton({ columns, minWidthClass, keyPrefix }) {
  const last = columns.length - 1;
  return (
    <div className="overflow-x-auto rounded-2xl border border-border/60 bg-white shadow-sm">
      <table className={`w-full ${minWidthClass} text-left`}>
        <thead className="border-b border-border bg-surface/60">
          <tr>
            {columns.map((column, idx) => (
              <th key={column.heading} className={idx === last ? LAST_HEADING_CLASS : HEADING_CLASS}>
                {column.heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(6)].map((_, idx) => (
            <tr key={`${keyPrefix}-${idx}`}>
              {columns.map((column, colIdx) => (
                <td key={column.heading} className="px-4 py-3">
                  {colIdx === last ? (
                    <div className={column.wrapperClass}>
                      <Skeleton className={column.skeleton} />
                    </div>
                  ) : (
                    <Skeleton className={column.skeleton} />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
