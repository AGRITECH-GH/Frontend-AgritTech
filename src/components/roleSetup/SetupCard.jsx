/** The card the setup steps sit in. */
const SetupCard = ({ children }) => (
  <div className="mx-auto w-full max-w-xl rounded-3xl border border-border/60 bg-white p-6 shadow-sm sm:p-8">
    {children}
  </div>
);

export default SetupCard;
