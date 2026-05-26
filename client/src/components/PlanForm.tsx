import { useState } from 'react';
import type { FamilyMember, Plan, PlanPriority, PlanStatus, ReminderChannel, ReminderMinutesBefore } from '../types';

type PlanDraft = Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>;

interface PlanFormProps {
  draft: PlanDraft;
  members: FamilyMember[];
  editingPlanId: string | null;
  onChange: (draft: PlanDraft) => void;
  onSave: () => void;
  onClose: () => void;
}

const priorities: Array<{ value: PlanPriority; label: string }> = [
  { value: 'low', label: '低' },
  { value: 'normal', label: '普通' },
  { value: 'high', label: '高' }
];

const statuses: Array<{ value: PlanStatus; label: string }> = [
  { value: 'draft', label: '草稿' },
  { value: 'pending', label: '待确认' },
  { value: 'active', label: '生效' },
  { value: 'in_progress', label: '进行中' },
  { value: 'done', label: '完成' },
  { value: 'cancelled', label: '取消' }
];

export function PlanForm({ draft, members, editingPlanId, onChange, onSave, onClose }: PlanFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const errors = validateDraft(draft);

  function update<K extends keyof PlanDraft>(key: K, value: PlanDraft[K]) {
    onChange({ ...draft, [key]: value });
  }

  function toggleRelated(memberId: string) {
    const next = draft.relatedMemberIds.includes(memberId)
      ? draft.relatedMemberIds.filter((id) => id !== memberId)
      : [...draft.relatedMemberIds, memberId];
    update('relatedMemberIds', next);
  }

  function submit() {
    setSubmitted(true);
    if (errors.length > 0) return;
    onSave();
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="plan-form" role="dialog" aria-modal="true" aria-label="计划表单">
        <div className="form-header">
          <h2>{editingPlanId ? '编辑计划' : '新建计划'}</h2>
          <button type="button" onClick={onClose}>关闭</button>
        </div>

        {submitted && errors.length > 0 ? (
          <ul className="form-errors">
            {errors.map((error) => <li key={error}>{error}</li>)}
          </ul>
        ) : null}

        <label>
          标题
          <input value={draft.title} onChange={(event) => update('title', event.target.value)} />
        </label>

        <div className="form-grid">
          <label>
            日期
            <input type="date" value={draft.date} onChange={(event) => update('date', event.target.value)} />
          </label>
          <label>
            开始
            <input type="time" value={draft.startTime} onChange={(event) => update('startTime', event.target.value)} />
          </label>
          <label>
            结束
            <input type="time" value={draft.endTime} onChange={(event) => update('endTime', event.target.value)} />
          </label>
        </div>

        <div className="form-grid">
          <label>
            负责人
            <select value={draft.ownerId} onChange={(event) => update('ownerId', event.target.value)}>
              {members.map((member) => <option value={member.id} key={member.id}>{member.name}</option>)}
            </select>
          </label>
          <label>
            标签
            <input value={draft.tag} onChange={(event) => update('tag', event.target.value)} />
          </label>
          <label>
            优先级
            <select value={draft.priority} onChange={(event) => update('priority', event.target.value as PlanPriority)}>
              {priorities.map((priority) => <option value={priority.value} key={priority.value}>{priority.label}</option>)}
            </select>
          </label>
        </div>

        <label>
          状态
          <select value={draft.status} onChange={(event) => update('status', event.target.value as PlanStatus)}>
            {statuses.map((status) => <option value={status.value} key={status.value}>{status.label}</option>)}
          </select>
        </label>

        <fieldset>
          <legend>相关成员</legend>
          <div className="check-grid">
            {members.map((member) => (
              <label key={member.id}>
                <input
                  type="checkbox"
                  checked={draft.relatedMemberIds.includes(member.id)}
                  onChange={() => toggleRelated(member.id)}
                />
                {member.name}
              </label>
            ))}
          </div>
        </fieldset>

        <label>
          备注
          <textarea value={draft.notes} onChange={(event) => update('notes', event.target.value)} rows={3} />
        </label>

        <fieldset>
          <legend>提醒</legend>
          <label>
            <input
              type="checkbox"
              checked={draft.reminderEnabled}
              onChange={(event) => update('reminderEnabled', event.target.checked)}
            />
            启用提醒
          </label>
          <div className="form-grid">
            <label>
              提前多久
              <select
                value={draft.reminderMinutesBefore}
                onChange={(event) => update('reminderMinutesBefore', Number(event.target.value) as ReminderMinutesBefore)}
                disabled={!draft.reminderEnabled}
              >
                <option value={0}>不提醒</option>
                <option value={5}>5 分钟</option>
                <option value={15}>15 分钟</option>
                <option value={30}>30 分钟</option>
                <option value={60}>60 分钟</option>
                <option value={120}>120 分钟</option>
              </select>
            </label>
            <label>
              通知方式
              <select
                value={draft.reminderChannel}
                onChange={(event) => update('reminderChannel', event.target.value as ReminderChannel)}
                disabled={!draft.reminderEnabled}
              >
                <option value="in-app">仅应用内</option>
                <option value="browser">浏览器通知</option>
              </select>
            </label>
          </div>
        </fieldset>

        <div className="form-actions">
          <button type="button" onClick={onClose}>取消</button>
          <button className="primary-button" type="button" onClick={submit}>保存</button>
        </div>
      </section>
    </div>
  );
}

function validateDraft(draft: PlanDraft): string[] {
  const errors: string[] = [];
  if (!draft.title.trim()) errors.push('标题不能为空。');
  if (!draft.date) errors.push('日期不能为空。');
  if (!draft.ownerId) errors.push('负责人不能为空。');
  if (!draft.startTime || !draft.endTime) errors.push('起止时间不能为空。');
  if (draft.startTime && draft.endTime && draft.endTime <= draft.startTime) errors.push('结束时间必须晚于开始时间。');
  return errors;
}
