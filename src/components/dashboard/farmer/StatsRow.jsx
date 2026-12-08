import StatCard from "@/components/dashboard/StatCard";

export default function StatsRow({ stats }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row">
      {stats.map((stat) => (
        <StatCard key={stat.id} label={stat.label} value={stat.value} icon={stat.icon} to={stat.to} />
      ))}
    </div>
  );
}
