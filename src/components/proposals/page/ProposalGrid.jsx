import { splitIntoColumns } from "@/lib/barterProposals";
import NewExchangeCTA from "../NewExchangeCTA";
import ProposalCard from "../ProposalCard";

const ProposalButton = ({ proposal, highlighted, updating, onOpen, onStatusChange }) => (
  <button
    type="button"
    data-barter-id={String(proposal.id)}
    onClick={() => onOpen(proposal)}
    className={`w-full text-left block rounded-2xl transition-shadow duration-300 ${
      highlighted ? "ring-2 ring-primary/60 shadow-lg" : ""
    }`}
  >
    <ProposalCard
      proposal={proposal}
      updating={updating}
      onStatusChange={(newStatus) => onStatusChange(proposal.id, newStatus)}
    />
  </button>
);

/** The proposals in two columns, with the new-exchange card closing the right one. */
export default function ProposalGrid({ proposals, highlightedId, updating, onOpen, onStatusChange }) {
  const renderColumn = (column) =>
    column.map((proposal) => (
      <ProposalButton
        key={proposal.id}
        proposal={proposal}
        highlighted={highlightedId === String(proposal.id)}
        updating={updating === proposal.id}
        onOpen={onOpen}
        onStatusChange={onStatusChange}
      />
    ));
  const [left, right] = splitIntoColumns(proposals);

  return (
    <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div className="flex flex-col gap-5">{renderColumn(left)}</div>
      <div className="flex flex-col gap-5">
        {renderColumn(right)}
        <NewExchangeCTA />
      </div>
    </div>
  );
}
