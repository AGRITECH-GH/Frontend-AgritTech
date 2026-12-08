const TONE_CLASSES = {
  success: "font-semibold text-green-700",
  warning: "font-semibold text-amber-700",
  danger: "font-semibold text-red-700",
};

/** "Status: <value>" with the value coloured by tone. */
const StatusLabel = ({ tone, children }) => (
  <p className="mt-1 text-sm text-gray-600">
    Status:{" "}
    <span className={TONE_CLASSES[tone]}>{children}</span>
  </p>
);

export default StatusLabel;
