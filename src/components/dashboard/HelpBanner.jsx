import { Link } from "react-router-dom";
import { LifeBuoy, UserRoundSearch } from "lucide-react";

/** Where farmers can get help: a field agent, or the help centre. */
const HelpBanner = ({ onFindAgent }) => (
  <section className="flex flex-col gap-4 rounded-2xl bg-foreground px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
    <div className="max-w-md">
      <h2 className="text-base font-bold text-white">Need help with your listings?</h2>
      <p className="mt-1 text-sm text-white/70">
        A field agent can help you list your products and handle barter offers.
      </p>
    </div>

    <div className="flex shrink-0 flex-wrap gap-3">
      <button
        type="button"
        onClick={onFindAgent}
        className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
      >
        <UserRoundSearch className="h-4 w-4" aria-hidden="true" />
        Find a field agent
      </button>
      <Link
        to="/support"
        className="flex items-center gap-2 rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
      >
        <LifeBuoy className="h-4 w-4" aria-hidden="true" />
        Help centre
      </Link>
    </div>
  </section>
);

export default HelpBanner;
