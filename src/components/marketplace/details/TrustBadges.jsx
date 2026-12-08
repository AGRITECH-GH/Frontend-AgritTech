import { Shield } from "lucide-react";

const TrustBadges = () => (
  <div className="flex flex-col gap-3 sm:flex-row pt-4 border-t border-border/40">
    <div className="flex flex-1 items-center gap-2 text-xs text-muted">
      <Shield className="h-4 w-4 text-green-600 shrink-0" aria-hidden="true" />
      Escrow Protected
    </div>
  </div>
);

export default TrustBadges;
