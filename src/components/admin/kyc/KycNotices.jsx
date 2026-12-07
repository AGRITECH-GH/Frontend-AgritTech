const ERROR_CLASS = "rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700";

/** The queue load error, then the latest action result. */
const KycNotices = ({ loadError, success, error }) => (
  <>
    {loadError ? <div className={ERROR_CLASS}>{loadError}</div> : null}

    {success ? (
      <div className="mb-4 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
        {success}
      </div>
    ) : null}

    {error ? <div className={`mb-4 ${ERROR_CLASS}`}>{error}</div> : null}
  </>
);

export default KycNotices;
