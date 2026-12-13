/** A switch that saves the account's active state; your own account can't be switched off. */
const ActiveSwitch = ({ user, isSelf, busy, onToggle }) => {
  const label = user.isActive
    ? `Suspend ${user.name}`
    : `Reactivate ${user.name}`;
  return (
    <button
      type="button"
      aria-label={isSelf ? "You can't suspend your own account" : label}
      title={isSelf ? "You can't suspend your own account" : label}
      onClick={() => onToggle(user)}
      disabled={isSelf || busy}
      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 ${
        user.isActive ? "bg-primary" : "bg-gray-300"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
          user.isActive ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
};

export default ActiveSwitch;
