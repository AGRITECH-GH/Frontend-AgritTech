import ProposalCard from "../ProposalCard";

/** The proposals, newest first, reading left to right in rows. */
export default function ProposalGrid({ proposals, updating, actions, onViewDetails, onOfferAgain }) {
  return (
    <ul className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
      {proposals.map((proposal) => (
        <li key={proposal.id}>
          <ProposalCard
            proposal={proposal}
            updating={updating === proposal.id}
            messaging={actions.messaging === proposal.id}
            error={actions.errors[proposal.id]}
            onRequestChange={actions.requestChange}
            onViewDetails={onViewDetails}
            onMessage={actions.messageOtherParty}
            onOfferAgain={onOfferAgain}
          />
        </li>
      ))}
    </ul>
  );
}
