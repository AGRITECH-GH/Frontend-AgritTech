import {
  CheckCircle2,
  CreditCard,
  PackageCheck,
  Repeat,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { formatActivityTime } from "@/lib/activityHistory";

const ACTIVITY_STYLES = {
  order: {
    Icon: CheckCircle2,
    iconClass: "text-green-600",
    bgClass: "bg-green-50",
  },
  payment: {
    Icon: CreditCard,
    iconClass: "text-blue-500",
    bgClass: "bg-blue-50",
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
  price: {
    Icon: TrendingUp,
    iconClass: "text-orange-500",
    bgClass: "bg-orange-50",
  },
};

/** One event: its icon, what happened and when. */
const ActivityRow = ({ item }) => {
  const { Icon, iconClass, bgClass } =
    ACTIVITY_STYLES[item.configKey] ?? ACTIVITY_STYLES.order;
  const { date, time } = formatActivityTime(item.iso);

  return (
    <div className="flex items-start gap-4 px-6 py-5">
      <span
        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${bgClass}`}
      >
        <Icon className={`h-4 w-4 ${iconClass}`} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{item.title}</p>
        <p className="mt-0.5 truncate text-sm text-muted">{item.detail}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-xs font-medium text-foreground">{date}</p>
        <p className="text-xs text-muted">{time}</p>
      </div>
    </div>
  );
};

export default ActivityRow;
