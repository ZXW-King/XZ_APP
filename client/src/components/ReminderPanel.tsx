import type { ReminderQueueItem } from '../lib/calendar';

interface ReminderPanelProps {
  reminders: ReminderQueueItem[];
  browserNotificationEnabled: boolean;
  onEnableBrowserNotifications: () => void;
}

export function ReminderPanel({ reminders, browserNotificationEnabled, onEnableBrowserNotifications }: ReminderPanelProps) {
  return (
    <section className="reminder-panel">
      <div className="section-heading">
        <p className="eyebrow">提醒</p>
        <h2>即将到来的事项</h2>
      </div>
      <div className="reminder-actions">
        <button type="button" onClick={onEnableBrowserNotifications} disabled={browserNotificationEnabled}>
          {browserNotificationEnabled ? '浏览器通知已开启' : '启用浏览器通知'}
        </button>
      </div>
      <div className="reminder-list">
        {reminders.map((reminder) => (
          <article className="reminder-item" key={reminder.planId}>
            <strong>{reminder.title}</strong>
            <span>{reminder.date} {reminder.startTime} · {reminder.channel === 'browser' ? '浏览器通知' : '应用内提醒'}</span>
            <span>{reminder.minutesLeft <= 0 ? '现在提醒' : `${reminder.minutesLeft} 分钟后提醒`}</span>
          </article>
        ))}
        {reminders.length === 0 ? <p className="muted">暂无即将提醒。</p> : null}
      </div>
    </section>
  );
}
