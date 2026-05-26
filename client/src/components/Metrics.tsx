import type { WeeklyStats } from '../lib/stats';

interface MetricsProps {
  stats: WeeklyStats;
}

export function Metrics({ stats }: MetricsProps) {
  const items = [
    { label: '本周计划', value: stats.weeklyPlanCount },
    { label: '完成率', value: `${stats.completionRate}%` },
    { label: '冲突数', value: stats.conflictCount },
    { label: '待确认', value: stats.pendingCount }
  ];

  return (
    <section className="metrics-grid">
      {items.map((item) => (
        <div className="metric-card" key={item.label}>
          <span>{item.label}</span>
          <strong>{item.value}</strong>
        </div>
      ))}
    </section>
  );
}
