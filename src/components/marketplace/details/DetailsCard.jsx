/** White section card with a heading, used for the lower page sections. */
const DetailsCard = ({ title, headingSpacing = "mb-4", children }) => (
  <div className="mt-8 rounded-2xl border border-border/60 bg-white p-4 shadow-sm sm:p-6">
    <h2 className={`text-lg font-bold text-foreground ${headingSpacing}`}>
      {title}
    </h2>
    {children}
  </div>
);

export default DetailsCard;
