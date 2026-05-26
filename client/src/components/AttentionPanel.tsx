import type { ReactNode } from 'react';
import type { ConflictGroup } from '../lib/conflicts';
import type { FamilyMember, Plan } from '../types';

interface AttentionPanelProps {
  selectedMember: FamilyMember | undefined;
  relatedPlans: Plan[];
  conflictGroups: ConflictGroup[];
  plans: Plan[];
  members: FamilyMember[];
  onEditPlan: (plan: Plan) => void;
  intakeSlot?: ReactNode;
}

export function AttentionPanel({ selectedMember, relatedPlans, conflictGroups, plans, members, onEditPlan, intakeSlot }: AttentionPanelProps) {
  const planMap = new Map(plans.map((plan) => [plan.id, plan]));
  const memberMap = new Map(members.map((member) => [member.id, member]));
  const pending = relatedPlans.filter((plan) => plan.status === 'pending' || plan.status === 'in_progress');

  return (
    <aside className="attention-panel">
      {intakeSlot}

      <section>
        <p className="eyebrow">与我相关</p>
        <h2>{selectedMember?.name ?? '未选择成员'}</h2>
        {relatedPlans.slice(0, 5).map((plan) => (
          <button className="attention-item" type="button" key={plan.id} onClick={() => onEditPlan(plan)}>
            <strong>{plan.title}</strong>
            <span>{plan.date} {plan.startTime}</span>
          </button>
        ))}
        {relatedPlans.length === 0 ? <p className="muted">暂无相关计划。</p> : null}
      </section>

      <section>
        <h2>冲突提醒</h2>
        {conflictGroups.map((group) => (
          <div className="attention-box conflict-box" key={group.id}>
            <strong>{memberMap.get(group.ownerId)?.name ?? '成员'} · {group.date}</strong>
            {group.planIds.map((planId) => {
              const plan = planMap.get(planId);
              return plan ? (
                <button type="button" key={plan.id} onClick={() => onEditPlan(plan)}>
                  {plan.startTime}-{plan.endTime} {plan.title}
                </button>
              ) : null;
            })}
          </div>
        ))}
        {conflictGroups.length === 0 ? <p className="muted">没有时间冲突。</p> : null}
      </section>

      <section>
        <h2>待处理</h2>
        {pending.map((plan) => (
          <button className="attention-item" type="button" key={plan.id} onClick={() => onEditPlan(plan)}>
            <strong>{plan.title}</strong>
            <span>{plan.status === 'pending' ? '等待确认' : '正在进行'}</span>
          </button>
        ))}
        {pending.length === 0 ? <p className="muted">暂无待处理事项。</p> : null}
      </section>
    </aside>
  );
}
