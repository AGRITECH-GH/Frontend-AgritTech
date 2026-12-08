import { Link } from "react-router-dom";
import { getStatusMeta } from "@/lib/orderUtils";
import PanelHeader from "./PanelHeader";

/** The latest orders, each opening its order. */
const RecentActivity = ({ items }) => (
  <section aria-labelledby="recent-activity-title" className="rounded-2xl bg-white p-5 shadow-sm">
    <PanelHeader id="recent-activity-title" title="Recent orders" linkTo="/activity" linkLabel="See all activity" />

    {items.length === 0 ? (
      <p className="py-4 text-center text-sm text-muted">No orders yet. New orders will show up here.</p>
    ) : (
      <ul className="-mx-2 flex flex-col gap-1">
        {items.map((item) => {
          const { icon: Icon, color, bg } = getStatusMeta(item.status);
          return (
            <li key={item.id}>
              <Link to={item.to} className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-surface">
                <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${bg}`}>
                  <Icon className={`h-4 w-4 ${color}`} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-foreground">{item.title}</span>
                  <span className="block truncate text-xs text-muted">{item.detail}</span>
                  <span className="mt-0.5 block text-[11px] text-muted/80">{item.date}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    )}
  </section>
);

export default RecentActivity;
