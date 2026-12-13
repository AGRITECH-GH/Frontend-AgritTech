import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { hasListingActivity } from "@/lib/adminDashboard";

/**
 * New active listings each weekday, this week against last week. Hovering a
 * day shows both counts.
 *
 * @param {{ data: Array<{ day, current, previous }> }} props
 */
const ListingActivityChart = ({ data }) => (
  <div className="rounded-2xl bg-white p-5 shadow-sm">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-base font-bold text-foreground">
        New listings: this week vs last week
      </h2>
      <div className="flex items-center gap-4 text-xs font-medium text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-primary" />
          This week
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-gray-200" />
          Last week
        </span>
      </div>
    </div>

    <div className="relative">
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barCategoryGap="30%" barGap={4}>
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#6b7280" }}
          />
          <YAxis hide allowDecimals={false} />
          <Tooltip
            cursor={{ fill: "#f3f4f6" }}
            contentStyle={{
              borderRadius: "0.75rem",
              border: "1px solid #e2e8f0",
              fontSize: 12,
            }}
          />
          <Bar
            dataKey="previous"
            fill="#e5e7eb"
            radius={[4, 4, 0, 0]}
            name="Last week"
          />
          <Bar
            dataKey="current"
            fill="#0FBD3B"
            radius={[4, 4, 0, 0]}
            name="This week"
          />
        </BarChart>
      </ResponsiveContainer>
      {!hasListingActivity(data) && (
        <p className="absolute inset-0 flex items-center justify-center text-sm text-muted">
          No new listings in the last two weeks.
        </p>
      )}
    </div>
  </div>
);

export default ListingActivityChart;
