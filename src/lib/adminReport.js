/**
 * The admin overview's CSV report: its file name and its rows.
 */
import { formatShortDate } from "@/lib/farmerDashboard";

/** "2026-12-13", for the report's file name. */
const isoDay = (date) => date.toISOString().slice(0, 10);

export const reportFileName = (date) =>
  `farmbridge-admin-report-${isoDay(date)}.csv`;

/** The rows of the overview's CSV report. */
export const buildDashboardReportRows = ({
  generatedAt,
  stats,
  chartData,
  regionalFocus,
  users,
  usersFailed,
}) => [
  ["Report generated", generatedAt],
  [""],
  ["Summary"],
  ...stats.map((item) => [item.label, item.value]),
  [""],
  ["New listings", "This week", "Last week"],
  ...chartData.map((item) => [item.day, item.current, item.previous]),
  [""],
  ["Regional focus", regionalFocus?.title || "N/A"],
  ["Regional notes", regionalFocus?.description || "N/A"],
  [""],
  ["Users"],
  ...(usersFailed
    ? [["Couldn't be loaded"]]
    : [
        ["Name", "Email", "Role", "Status", "Date joined"],
        ...users.map((user) => [
          user.name,
          user.email,
          user.role,
          user.isActive ? "Active" : "Suspended",
          formatShortDate(user.joinedAt) || "Unknown",
        ]),
      ]),
];
