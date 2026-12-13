// Label, badge colours and stock-bar colour for each inventory status.
const STATUS_DISPLAY = {
  active: { label: "Active", badge: "bg-green-100 text-green-700", bar: "bg-green-500" },
  low: { label: "Low Stock", badge: "bg-orange-100 text-orange-700", bar: "bg-orange-500" },
  outofstock: { label: "Out of Stock", badge: "bg-gray-100 text-gray-700", bar: "bg-gray-300" },
  review: { label: "In Review", badge: "bg-blue-100 text-blue-700", bar: "bg-blue-400" },
  draft: { label: "Draft", badge: "bg-amber-100 text-amber-700", bar: "bg-amber-400" },
};
const UNKNOWN_STATUS = { label: undefined, badge: undefined, bar: "bg-gray-300" };

export const getStatusDisplay = (status) => STATUS_DISPLAY[status] || UNKNOWN_STATUS;
