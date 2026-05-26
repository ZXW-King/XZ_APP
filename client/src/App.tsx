import { useEffect, useMemo, useState } from 'react';
import { AttentionPanel } from './components/AttentionPanel';
import { IntakePanel } from './components/IntakePanel';
import { MemberPanel } from './components/MemberPanel';
import { Metrics } from './components/Metrics';
import { PlanForm } from './components/PlanForm';
import { TemplateBar } from './components/TemplateBar';
import { Timeline } from './components/Timeline';
import { initialState } from './data/seed';
import { findConflictGroups, getConflictingPlanIds } from './lib/conflicts';
import { addMinutes, getToday, getWeekRange, isDateInRange } from './lib/dates';
import { getHealth } from './lib/api';
import { calculateWeeklyStats } from './lib/stats';
import { loadAppState, resetAppState, saveAppState } from './lib/storage';
import type { AppState, DateFilter, FamilyMember, Plan, PlanStatus, PlanTemplate } from './types';

type PlanDraft = Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>;

const nextStatus: Partial<Record<PlanStatus, PlanStatus>> = {
  draft: 'pending',
  pending: 'active',
  active: 'in_progress',
  in_progress: 'done'
};

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function blankDraft(memberId: string): PlanDraft {
  const today = getToday();
  return {
    title: '',
    date: today,
    startTime: '09:00',
    endTime: '10:00',
    ownerId: memberId,
    relatedMemberIds: [],
    tag: '家庭',
    priority: 'normal',
    status: 'draft',
    notes: ''
  };
}

function draftFromTemplate(template: PlanTemplate, memberId: string): PlanDraft {
  const startTime = '09:00';
  return {
    ...blankDraft(memberId),
    title: template.title,
    tag: template.tag,
    priority: template.priority,
    notes: template.notes,
    startTime,
    endTime: addMinutes(startTime, template.durationMinutes),
    status: 'pending'
  };
}

export default function App() {
  const loaded = useMemo(() => loadAppState(), []);
  const [state, setState] = useState<AppState>(loaded.state);
  const [selectedMemberId, setSelectedMemberId] = useState(loaded.state.members[0]?.id ?? '');
  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [storageMessage, setStorageMessage] = useState<string | null>(loaded.error);
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null);
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [providerStatus, setProviderStatus] = useState('智能服务检查中');

  useEffect(() => {
    if (state === initialState) return;
    setStorageMessage(saveAppState(state));
  }, [state]);

  useEffect(() => {
    getHealth()
      .then((health) => setProviderStatus(`LLM ${health.llmProvider} · 语音 ${health.asrProvider}`))
      .catch(() => setProviderStatus('智能服务不可用，仍可手动录入'));
  }, []);

  const conflictGroups = useMemo(() => findConflictGroups(state.plans), [state.plans]);
  const conflictingPlanIds = useMemo(() => getConflictingPlanIds(conflictGroups), [conflictGroups]);
  const today = getToday();
  const stats = useMemo(() => calculateWeeklyStats(state.plans, conflictGroups, today), [state.plans, conflictGroups, today]);
  const selectedMember = state.members.find((member) => member.id === selectedMemberId);

  const visiblePlans = useMemo(() => {
    if (dateFilter === 'today') return state.plans.filter((plan) => plan.date === today);
    const range = getWeekRange(today);
    return state.plans.filter((plan) => isDateInRange(plan.date, range.start, range.end));
  }, [dateFilter, state.plans, today]);

  const relatedPlans = useMemo(() => {
    return state.plans.filter((plan) => plan.ownerId === selectedMemberId || plan.relatedMemberIds.includes(selectedMemberId));
  }, [selectedMemberId, state.plans]);

  function savePlan() {
    if (!draft) return;
    const timestamp = new Date().toISOString();

    setState((current) => {
      if (editingPlanId) {
        return {
          ...current,
          plans: current.plans.map((plan) =>
            plan.id === editingPlanId ? { ...plan, ...draft, updatedAt: timestamp } : plan
          )
        };
      }

      return {
        ...current,
        plans: [
          ...current.plans,
          {
            ...draft,
            id: createId('plan'),
            createdAt: timestamp,
            updatedAt: timestamp
          }
        ]
      };
    });

    setDraft(null);
    setEditingPlanId(null);
  }

  function editPlan(plan: Plan) {
    const { id, createdAt, updatedAt, ...nextDraft } = plan;
    void id;
    void createdAt;
    void updatedAt;
    setDraft(nextDraft);
    setEditingPlanId(plan.id);
  }

  function advanceStatus(plan: Plan) {
    const status = nextStatus[plan.status];
    if (!status) return;
    updatePlan(plan.id, { status });
  }

  function updatePlan(planId: string, patch: Partial<Plan>) {
    setState((current) => ({
      ...current,
      plans: current.plans.map((plan) =>
        plan.id === planId ? { ...plan, ...patch, updatedAt: new Date().toISOString() } : plan
      )
    }));
  }

  function addMember() {
    const name = window.prompt('成员名称');
    if (!name?.trim()) return;
    const role = window.prompt('成员角色', '普通成员') || '普通成员';
    const colors = ['#2563eb', '#db2777', '#16a34a', '#d97706', '#7c3aed'];
    const member: FamilyMember = {
      id: createId('member'),
      name: name.trim(),
      role,
      color: colors[state.members.length % colors.length]
    };
    setState((current) => ({ ...current, members: [...current.members, member] }));
    setSelectedMemberId(member.id);
  }

  function editMember(member: FamilyMember) {
    const name = window.prompt('成员名称', member.name);
    if (!name?.trim()) return;
    const role = window.prompt('成员角色', member.role) || member.role;
    setState((current) => ({
      ...current,
      members: current.members.map((item) => item.id === member.id ? { ...item, name: name.trim(), role } : item)
    }));
  }

  function deleteMember(memberId: string) {
    const isReferenced = state.plans.some((plan) => plan.ownerId === memberId || plan.relatedMemberIds.includes(memberId));
    if (isReferenced) {
      setDeleteMessage('该成员仍被计划引用，请先调整相关计划。');
      return;
    }
    setDeleteMessage(null);
    setState((current) => ({ ...current, members: current.members.filter((member) => member.id !== memberId) }));
    if (selectedMemberId === memberId) setSelectedMemberId(state.members.find((member) => member.id !== memberId)?.id ?? '');
  }

  function resetData() {
    const nextState = resetAppState();
    setState(nextState);
    setSelectedMemberId(nextState.members[0]?.id ?? '');
    setStorageMessage('已恢复示例数据。');
  }

  function openDraft(nextDraft: PlanDraft) {
    setDraft(nextDraft);
    setEditingPlanId(null);
  }

  return (
    <main className="workspace">
      <header className="app-topbar">
        <div>
          <p className="eyebrow">XZ_APP</p>
          <h1>{state.familyName}</h1>
          <span>{providerStatus}</span>
        </div>
        <button type="button" onClick={resetData}>重置示例</button>
      </header>

      <MemberPanel
        familyName={state.familyName}
        members={state.members}
        selectedMemberId={selectedMemberId}
        onSelectMember={setSelectedMemberId}
        onAddMember={addMember}
        onEditMember={editMember}
        onDeleteMember={deleteMember}
        deleteMessage={deleteMessage}
      />

      <section className="main-panel">
        <header className="workspace-header">
          <div>
            <p className="eyebrow">家庭计划工作台</p>
            <h2>把输入、汇总、分发和反馈放在一个视图里</h2>
          </div>
        </header>

        {storageMessage ? <p className="notice">{storageMessage}</p> : null}

        <Metrics stats={stats} />

        <div className="toolbar">
          <TemplateBar
            templates={state.templates}
            onCreateBlank={() => {
              setDraft(blankDraft(selectedMemberId));
              setEditingPlanId(null);
            }}
            onUseTemplate={(template) => {
              setDraft(draftFromTemplate(template, selectedMemberId));
              setEditingPlanId(null);
            }}
          />
          <div className="segmented">
            <button className={dateFilter === 'today' ? 'is-active' : ''} type="button" onClick={() => setDateFilter('today')}>今天</button>
            <button className={dateFilter === 'week' ? 'is-active' : ''} type="button" onClick={() => setDateFilter('week')}>本周</button>
          </div>
        </div>

        <Timeline
          plans={visiblePlans}
          members={state.members}
          conflictingPlanIds={conflictingPlanIds}
          onEditPlan={editPlan}
          onAdvanceStatus={advanceStatus}
          onCancelPlan={(plan) => updatePlan(plan.id, { status: 'cancelled' })}
        />
      </section>

      <AttentionPanel
        selectedMember={selectedMember}
        relatedPlans={relatedPlans}
        conflictGroups={conflictGroups}
        plans={state.plans}
        members={state.members}
        onEditPlan={editPlan}
        intakeSlot={(
          <IntakePanel
            members={state.members}
            referenceDate={today}
            providerStatus={providerStatus}
            onDraftReady={openDraft}
          />
        )}
      />

      {draft ? (
        <PlanForm
          draft={draft}
          members={state.members}
          editingPlanId={editingPlanId}
          onChange={setDraft}
          onSave={savePlan}
          onClose={() => {
            setDraft(null);
            setEditingPlanId(null);
          }}
        />
      ) : null}
    </main>
  );
}
