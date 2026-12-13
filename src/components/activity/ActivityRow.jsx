import { Link } from "react-router-dom";
import {
  ChevronRight,
  PackageCheck,
  Repeat,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { formatActivityTime } from "@/lib/activityHistory";

const ACTIVITY_STYLES = {
  order: {
    Icon: ShoppingBag,
    iconClass: "text-green-600",
    bgClass: "bg-green-50",
  },
  order_cancelled: {
    Icon: XCircle,
    iconClass: "text-red-400",
    bgClass: "bg-red-50",
  },
  barter_pending: {
    Icon: Repeat,
    iconClass: "text-purple-500",
    bgClass: "bg-purple-50",
  },
  barter_accepted: {
    Icon: PackageCheck,
    iconClass: "text-emerald-600",
    bgClass: "bg-emerald-50",
  },
  barter_rejected: {
    Icon: XCircle,
    iconClass: "text-red-400",
    bgClass: "bg-red-50",
  },
};

/** One event: its icon, what happened and when, opening the page that handles it. */
const ActivityRow = ({ item }) => {
  const { Icon, iconClass, bgClass } =
    ACTIVITY_STYLES[item.style] ?? ACTIVITY_STYLES.order;
  const { date, time } = formatActivityTime(item.iso);

  return (
    <Link
      to={item.to}
      className="flex items-start gap-4 px-6 py-5 transition-colors hover:bg-surface/60 focus-visible:bg-surface/60 focus-visible:outline-none"
    >
      <span
        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${bgClass}`}
      >
        <Icon aria-hidden="true" className={`h-4 w-4 ${iconClass}`} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{item.title}</p>
        <p className="mt-0.5 text-sm text-muted">{item.detail}</p>
        {item.note && (
          <p className="mt-1 truncate text-sm italic text-muted">
            “{item.note}”
          </p>
        )}
      </div>
      <div className="shrink-0 text-right">
        <p className="text-xs font-medium text-foreground">{date}</p>
        <p className="text-xs text-muted">{time}</p>
      </div>
      <ChevronRight
        aria-hidden="true"
        className="mt-2.5 h-4 w-4 shrink-0 text-muted"
      />
    </Link>
  );
};

export default ActivityRow;
