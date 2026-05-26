export interface ActivityFeedItem {
  id: string;
  kind: 'reminder' | 'draft' | 'conflict' | 'done';
  title: string;
  detail: string;
  priority: 'high' | 'normal' | 'low';
}

interface ActivityFeedProps {
  items: ActivityFeedItem[];
}

export function ActivityFeed({ items }: ActivityFeedProps) {
  return (
    <section className="activity-feed">
      <div className="section-heading">
        <p className="eyebrow">活动流</p>
        <h2>瀑布流动态摘要</h2>
      </div>
      <div className="feed-list">
        {items.map((item, index) => (
          <button
            className={`feed-item feed-${item.kind} feed-${item.priority}`}
            type="button"
            key={item.id}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <strong>{item.title}</strong>
            <span>{item.detail}</span>
          </button>
        ))}
        {items.length === 0 ? <p className="muted">暂无动态。</p> : null}
      </div>
    </section>
  );
}
