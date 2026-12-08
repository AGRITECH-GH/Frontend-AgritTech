const ERROR_CLASS = "mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700";

/** Load error, then the latest action error or success. */
const UserNotices = ({ loadError, error, success }) => (
  <>
    {loadError && <div className={ERROR_CLASS}>{loadError}</div>}
    {error && <div className={ERROR_CLASS}>{error}</div>}
    {success && (
      <div className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
        {success}
      </div>
    )}
  </>
);

export default UserNotices;
