import type { FamilyMember, Plan, PlanStatus } from '../types';

const statusText: Record<PlanStatus, string> = {
  draft: '草稿',
  pending: '待确认',
  active: '生效',
  in_progress: '进行中',
  done: '完成',
  cancelled: '取消'
};

interface TimelineProps {
  plans: Plan[];
  members: FamilyMember[];
  conflictingPlanIds: Set<string>;
  onEditPlan: (plan: Plan) => void;
  onAdvanceStatus: (plan: Plan) => void;
  onCancelPlan: (plan: Plan) => void;
}

export function Timeline({ plans, members, conflictingPlanIds, onEditPlan, onAdvanceStatus, onCancelPlan }: TimelineProps) {
  const memberMap = new Map(members.map((member) => [member.id, member]));
  const sortedPlans = [...plans].sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));

  if (sortedPlans.length === 0) {
    return <section className="empty-state">当前筛选下没有计划。</section>;
  }

  return (
    <section className="timeline">
      {sortedPlans.map((plan) => {
        const owner = memberMap.get(plan.ownerId);
        const hasConflict = conflictingPlanIds.has(plan.id);
        return (
          <article className={`plan-card ${hasConflict ? 'has-conflict' : ''}`} key={plan.id}>
            <div className="plan-time">
              <strong>{plan.date}</strong>
              <span>{plan.startTime}-{plan.endTime}</span>
            </div>
            <div className="plan-body">
              <div className="plan-title-row">
                <h3>{plan.title}</h3>
                {hasConflict ? <span className="badge conflict">冲突</span> : null}
                <span className={`badge status-${plan.status}`}>{statusText[plan.status]}</span>
              </div>
              <p>{owner?.name ?? '未知成员'} · {plan.tag} · {plan.priority === 'high' ? '高优先级' : plan.priority === 'low' ? '低优先级' : '普通优先级'}</p>
              {plan.notes ? <p className="muted">{plan.notes}</p> : null}
            </div>
            <div className="plan-actions">
              <button type="button" onClick={() => onEditPlan(plan)}>编辑</button>
              {plan.status !== 'done' && plan.status !== 'cancelled' ? (
                <button type="button" onClick={() => onAdvanceStatus(plan)}>推进</button>
              ) : null}
              {plan.status !== 'cancelled' ? <button type="button" onClick={() => onCancelPlan(plan)}>取消</button> : null}
            </div>
          </article>
        );
      })}
    </section>
  );
}
