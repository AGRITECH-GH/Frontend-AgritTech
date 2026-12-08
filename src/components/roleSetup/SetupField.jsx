/** A labelled field on the role setup form. */
const SetupField = ({ label, children }) => (
  <div>
    <label className="mb-1.5 block text-sm font-medium text-gray-700">{label}</label>
    {children}
  </div>
);

export default SetupField;
