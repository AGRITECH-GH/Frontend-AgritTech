/** The page background and the card the setup form sits in. */
const SetupCard = ({ wide = true, children }) => (
  <div className="min-h-screen bg-gray-50 px-4 py-10">
    <div
      className={
        wide
          ? "mx-auto w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
          : "mx-auto w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      }
    >
      {children}
    </div>
  </div>
);

export default SetupCard;
