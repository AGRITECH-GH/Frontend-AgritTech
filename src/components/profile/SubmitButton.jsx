/** The full-width primary button at the foot of each account form. */
const SubmitButton = ({ disabled, children }) => (
  <button
    type="submit"
    disabled={disabled}
    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
  >
    {children}
  </button>
);

export default SubmitButton;
