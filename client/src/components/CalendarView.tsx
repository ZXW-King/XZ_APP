import { Fragment } from 'react';
import type { FamilyMember, Plan } from '../types';
import type { MonthSummary, WeekMatrix } from '../lib/calendar';
import type { CalendarView as CalendarViewType } from '../types';
import { buildDayAgenda } from '../lib/calendar';

interface CalendarViewProps {
  view: CalendarViewType;
  selectedDate: string;
  plans: Plan[];
  members: FamilyMember[];
  today: string;
  weekMatrix: WeekMatrix;
  monthSummary: MonthSummary;
  currentTimeLine: string;
  conflictingPlanIds: Set<string>;
  onSelectDate: (date: string) => void;
  onEditPlan: (plan: Plan) => void;
}

function formatWeekday(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('zh-CN', { weekday: 'short' });
}

function formatMonthCell(date: string): string {
  return `${Number(date.slice(8, 10))}`;
}

function formatMonthTitle(month: string): string {
  return new Date(`${month}-01T00:00:00`).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long'
  });
}

export function CalendarView({
  view,
  selectedDate,
  plans,
  members,
  today,
  weekMatrix,
  monthSummary,
  currentTimeLine,
  conflictingPlanIds,
  onSelectDate,
  onEditPlan
}: CalendarViewProps) {
  const memberMap = new Map(members.map((member) => [member.id, member]));
  const agenda = buildDayAgenda(plans, selectedDate);

  if (view === 'day') {
    return (
      <section className="calendar-view day-view">
        <header className="calendar-view-header">
          <div>
            <p className="eyebrow">日视图</p>
            <h2>{new Date(`${selectedDate}T00:00:00`).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</h2>
          </div>
          <span className="time-chip">{selectedDate === today ? `当前时间 ${currentTimeLine}` : '非今日视图'}</span>
        </header>
        <div className="day-agenda">
          {agenda.map((plan) => (
            <button className={`agenda-item ${conflictingPlanIds.has(plan.id) ? 'is-conflict' : ''}`} type="button" key={plan.id} onClick={() => onEditPlan(plan)}>
              <strong>{plan.startTime}-{plan.endTime}</strong>
              <span>{plan.title}</span>
              <small>{memberMap.get(plan.ownerId)?.name ?? '未知成员'} · {plan.tag}</small>
            </button>
          ))}
          {agenda.length === 0 ? <p className="muted">当天没有事项。</p> : null}
        </div>
      </section>
    );
  }

  if (view === 'week') {
    return (
      <section className="calendar-view week-view">
        <header className="calendar-view-header">
          <div>
            <p className="eyebrow">周视图</p>
            <h2>课程表</h2>
          </div>
          <span className="time-chip">当前时间 {currentTimeLine}</span>
        </header>
        <div className="week-grid">
          <div className="week-grid-head week-grid-corner" />
          {weekMatrix.days.map((date) => (
            <button className={`week-grid-head ${date === selectedDate ? 'is-selected' : ''}`} type="button" key={date} onClick={() => onSelectDate(date)}>
              <strong>{date.slice(5)}</strong>
              <span>{formatWeekday(date)}</span>
            </button>
          ))}
          {weekMatrix.rows.map((row) => {
            const isCurrentHour = selectedDate === today && currentTimeLine.startsWith(`${`${row.hour}`.padStart(2, '0')}`);
            return (
              <Fragment key={row.hour}>
                <div className={`week-time ${isCurrentHour ? 'is-current' : ''}`}>
                  {row.label}
                </div>
                {row.cells.map((cellPlans, dayIndex) => (
                  <div className={`week-cell ${weekMatrix.days[dayIndex] === selectedDate ? 'is-selected' : ''} ${isCurrentHour ? 'is-current' : ''}`} key={`${row.hour}-${weekMatrix.days[dayIndex]}`}>
                    {cellPlans.map((plan) => (
                      <button className={`mini-plan ${conflictingPlanIds.has(plan.id) ? 'is-conflict' : ''}`} type="button" key={plan.id} onClick={() => onEditPlan(plan)}>
                        <strong>{plan.startTime}</strong>
                        <span>{plan.title}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </Fragment>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="calendar-view month-view">
      <header className="calendar-view-header">
          <div>
            <p className="eyebrow">月视图</p>
            <h2>{formatMonthTitle(monthSummary.month)}</h2>
          </div>
      </header>
      <div className="month-grid">
        {['一', '二', '三', '四', '五', '六', '日'].map((weekday) => (
          <div className="month-weekday" key={weekday}>{weekday}</div>
        ))}
        {monthSummary.grid.flat().map((date, index) => {
          if (!date) return <div className="month-cell is-empty" key={`empty-${index}`} />;
          const summary = monthSummary.days[date] ?? { count: 0, conflictCount: 0, reminderCount: 0 };
          return (
            <button className={`month-cell ${date === selectedDate ? 'is-selected' : ''}`} type="button" key={date} onClick={() => onSelectDate(date)}>
              <strong>{formatMonthCell(date)}</strong>
              <span>{summary.count} 项</span>
              {summary.conflictCount > 0 ? <em>冲突 {summary.conflictCount}</em> : null}
              {summary.reminderCount > 0 ? <em>提醒 {summary.reminderCount}</em> : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
