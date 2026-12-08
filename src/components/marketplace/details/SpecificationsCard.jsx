import DetailsCard from "./DetailsCard";

const SpecificationsCard = ({ specifications }) => {
  if (specifications.length === 0) return null;

  return (
    <DetailsCard title="Product Specifications">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {specifications.map((spec) => (
          <div key={spec.label} className="bg-[#f5f6f1] rounded-lg p-3">
            <p className="text-xs uppercase tracking-wider text-muted font-semibold">
              {spec.label}
            </p>
            <p className="text-lg font-bold text-foreground mt-1">
              {spec.value}
            </p>
          </div>
        ))}
      </div>
    </DetailsCard>
  );
};

export default SpecificationsCard;
