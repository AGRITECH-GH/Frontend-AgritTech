import { useNavigate } from "react-router-dom";
import StatCard from "@/components/dashboard/StatCard";

export default function StatsRow({ stats }) {
  const navigate = useNavigate();
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row">
      {stats.map((stat) => (
        <StatCard
          key={stat.id}
          label={stat.label}
          value={stat.value}
          icon={stat.icon}
          onClick={stat.to ? () => navigate(stat.to) : undefined}
        />
      ))}
    </div>
  );
}
