import { useEffect } from "react";
import ProposalNotice from "@/components/proposals/page/ProposalNotice";

const FADE_AFTER_MS = 8000;

/** What just happened to an offer. It fades on its own after a while. */
export default function DashboardNotice({ notice, setNotice }) {
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), FADE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [notice, setNotice]);

  return <ProposalNotice notice={notice} onDismiss={() => setNotice(null)} />;
}
