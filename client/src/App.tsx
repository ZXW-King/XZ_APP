import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityFeed, type ActivityFeedItem } from './components/ActivityFeed';
import { AttentionPanel } from './components/AttentionPanel';
import { CalendarView } from './components/CalendarView';
import { CalendarWorkspace } from './components/CalendarWorkspace';
import { IntakePanel } from './components/IntakePanel';
import { MemberPanel } from './components/MemberPanel';
import { Metrics } from './components/Metrics';
import { PlanForm } from './components/PlanForm';
import { ReminderPanel } from './components/ReminderPanel';
import { TemplateBar } from './components/TemplateBar';
import { initialState } from './data/seed';
import { findConflictGroups, getConflictingPlanIds } from './lib/conflicts';
import { addMinutes, getToday, getWeekRange, isDateInRange } from './lib/dates';
import { getHealth } from './lib/api';
import { buildMonthSummary, buildReminderQueue, buildWeekMatrix, getCurrentTimeLine } from './lib/calendar';
import { calculateWeeklyStats } from './lib/stats';
import { loadAppState, resetAppState, saveAppState } from './lib/storage';
import type { AppState, CalendarView as CalendarViewMode, FamilyMember, Plan, PlanStatus, PlanTemplate } from './types';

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

function toDate(date: string): Date {
  return new Date(`${date}T00:00:00`);
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateLabel(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  });
}

function formatMonthLabel(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long'
  });
}

function formatWeekLabel(date: string): string {
  const range = getWeekRange(date);
  return `${range.start} 至 ${range.end}`;
}

function addDays(date: string, days: number): string {
  const next = toDate(date);
  next.setDate(next.getDate() + days);
  return formatLocalDate(next);
}

function addMonths(date: string, months: number): string {
  const next = toDate(date);
  next.setMonth(next.getMonth() + months);
  return formatLocalDate(next);
}

function shiftSelectedDate(date: string, view: CalendarViewMode, direction: -1 | 1): string {
  if (view === 'day') return addDays(date, direction);
  if (view === 'week') return addDays(date, direction * 7);
  return addMonths(date, direction);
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
    notes: '',
    reminderEnabled: false,
    reminderMinutesBefore: 0,
    reminderChannel: 'in-app'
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

function buildActivityFeedItems(
  plans: Plan[],
  conflictGroups: ReturnType<typeof findConflictGroups>,
  reminderQueue: ReturnType<typeof buildReminderQueue>,
  draft: PlanDraft | null,
  selectedMember: FamilyMember | undefined
): ActivityFeedItem[] {
  const items: ActivityFeedItem[] = [];

  if (draft) {
    items.push({
      id: 'draft',
      kind: 'draft',
      title: '待确认草稿',
      detail: draft.title ? `${draft.title} · ${draft.date} ${draft.startTime}` : '当前有未保存的事项草稿',
      priority: 'normal'
    });
  }

  reminderQueue.slice(0, 3).forEach((reminder) => {
    items.push({
      id: `reminder-${reminder.planId}`,
      kind: 'reminder',
      title: reminder.title,
      detail: `${reminder.date} ${reminder.startTime} · ${reminder.minutesLeft <= 0 ? '现在提醒' : `${reminder.minutesLeft} 分钟后`}`,
      priority: reminder.minutesLeft <= 0 ? 'high' : 'normal'
    });
  });

  conflictGroups.slice(0, 2).forEach((group) => {
    items.push({
      id: `conflict-${group.id}`,
      kind: 'conflict',
      title: `冲突 · ${group.date}`,
      detail: `${group.planIds.length} 个事项抢占同一负责人`,
      priority: 'high'
    });
  });

  const completed = plans.find((plan) => plan.status === 'done');
  if (completed) {
    items.push({
      id: `done-${completed.id}`,
      kind: 'done',
      title: '已完成事项',
      detail: `${completed.title} · ${completed.date}`,
      priority: 'low'
    });
  }

  if (selectedMember) {
    items.push({
      id: `member-${selectedMember.id}`,
      kind: 'draft',
      title: `关注 ${selectedMember.name}`,
      detail: `当前在看 ${selectedMember.role} 相关事项`,
      priority: 'normal'
    });
  }

  return items.slice(0, 6);
}

function canUseNotifications(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export default function App() {
  const loaded = useMemo(() => loadAppState(), []);
  const today = getToday();
  const [state, setState] = useState<AppState>(loaded.state);
  const [selectedMemberId, setSelectedMemberId] = useState(loaded.state.members[0]?.id ?? '');
  const [view, setView] = useState<CalendarViewMode>('week');
  const [selectedDate, setSelectedDate] = useState(today);
  const [storageMessage, setStorageMessage] = useState<string | null>(loaded.error);
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null);
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [providerStatus, setProviderStatus] = useState('智能服务检查中');
  const [nowIso, setNowIso] = useState(() => new Date().toISOString());
  const [browserNotificationsEnabled, setBrowserNotificationsEnabled] = useState(() => canUseNotifications() && window.Notification.permission === 'granted');
  const [notificationMessage, setNotificationMessage] = useState<string | null>(null);
  const notifiedReminderIds = useRef(new Set<string>());

  useEffect(() => {
    if (state === initialState) return;
    setStorageMessage(saveAppState(state));
  }, [state]);

  useEffect(() => {
    getHealth()
      .then((health) => setProviderStatus(`LLM ${health.llmProvider} · 语音 ${health.asrProvider}`))
      .catch(() => setProviderStatus('智能服务不可用，仍可手动录入'));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNowIso(new Date().toISOString()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const conflictGroups = useMemo(() => findConflictGroups(state.plans), [state.plans]);
  const conflictingPlanIds = useMemo(() => getConflictingPlanIds(conflictGroups), [conflictGroups]);
  const stats = useMemo(() => calculateWeeklyStats(state.plans, conflictGroups, today), [state.plans, conflictGroups, today]);
  const selectedMember = state.members.find((member) => member.id === selectedMemberId);
  const weekMatrix = useMemo(() => buildWeekMatrix(state.plans, selectedDate), [state.plans, selectedDate]);
  const monthSummary = useMemo(() => buildMonthSummary(state.plans, selectedDate.slice(0, 7)), [state.plans, selectedDate]);
  const reminderQueue = useMemo(() => buildReminderQueue(state.plans, nowIso), [state.plans, nowIso]);
  const currentTimeLine = useMemo(() => getCurrentTimeLine(nowIso), [nowIso]);
  const activityItems = useMemo(
    () => buildActivityFeedItems(state.plans, conflictGroups, reminderQueue, draft, selectedMember),
    [state.plans, conflictGroups, reminderQueue, draft, selectedMember]
  );

  const visiblePlans = useMemo(() => {
    if (view === 'day') return state.plans.filter((plan) => plan.date === selectedDate);
    if (view === 'week') {
      const range = getWeekRange(selectedDate);
      return state.plans.filter((plan) => isDateInRange(plan.date, range.start, range.end));
    }
    const month = selectedDate.slice(0, 7);
    return state.plans.filter((plan) => plan.date.startsWith(month));
  }, [view, state.plans, selectedDate]);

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
    const colors = ['#0f766e', '#2563eb', '#db2777', '#d97706', '#7c3aed'];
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
      members: current.members.map((item) => (item.id === member.id ? { ...item, name: name.trim(), role } : item))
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
    setSelectedDate(today);
    setView('week');
    setStorageMessage('已恢复示例数据。');
    setNotificationMessage(null);
  }

  function openDraft(nextDraft: PlanDraft) {
    setDraft(nextDraft);
    setEditingPlanId(null);
  }

  async function enableBrowserNotifications() {
    if (!canUseNotifications()) {
      setNotificationMessage('当前浏览器不支持通知。');
      return;
    }

    const permission = await window.Notification.requestPermission();
    if (permission === 'granted') {
      setBrowserNotificationsEnabled(true);
      setNotificationMessage('浏览器通知已开启。');
      return;
    }

    setBrowserNotificationsEnabled(false);
    setNotificationMessage('未授权浏览器通知，仍可使用应用内提醒。');
  }

  useEffect(() => {
    if (!browserNotificationsEnabled || !canUseNotifications()) return;

    reminderQueue.forEach((reminder) => {
      if (reminder.minutesLeft > 0) return;
      if (notifiedReminderIds.current.has(reminder.planId)) return;
      try {
        notifiedReminderIds.current.add(reminder.planId);
        new window.Notification('XZ_APP 提醒', {
          body: `${reminder.title} · ${reminder.date} ${reminder.startTime}`
        });
      } catch {
        setBrowserNotificationsEnabled(false);
        setNotificationMessage('浏览器通知发送失败，已回退到应用内提醒。');
      }
    });
  }, [browserNotificationsEnabled, reminderQueue]);

  const calendarHeader = view === 'day' ? formatDateLabel(selectedDate) : view === 'week' ? formatWeekLabel(selectedDate) : formatMonthLabel(selectedDate);

  return (
    <main className="workspace">
      <header className="app-topbar">
        <div>
          <p className="eyebrow">XZ_APP</p>
          <h1>{state.familyName}</h1>
          <span>{providerStatus}</span>
        </div>
        <div className="topbar-actions">
          <button type="button" onClick={resetData}>重置示例</button>
        </div>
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

      <CalendarWorkspace
        main={(
          <>
            <section className="workspace-header">
              <div className="workspace-header-copy">
                <div>
                  <p className="eyebrow">家庭计划工作台</p>
                  <h2>课程表视图把计划按天、周、月摆开</h2>
                </div>
                <div className="date-chip">
                  <span>{calendarHeader}</span>
                  <strong>{selectedDate}</strong>
                </div>
              </div>
              {storageMessage ? <p className="notice">{storageMessage}</p> : null}
              {notificationMessage ? <p className="notice notice-accent">{notificationMessage}</p> : null}
            </section>

            <Metrics stats={stats} />

            <section className="toolbar">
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

              <div className="toolbar-controls">
                <div className="segmented">
                  <button className={view === 'day' ? 'is-active' : ''} type="button" onClick={() => setView('day')}>日</button>
                  <button className={view === 'week' ? 'is-active' : ''} type="button" onClick={() => setView('week')}>周</button>
                  <button className={view === 'month' ? 'is-active' : ''} type="button" onClick={() => setView('month')}>月</button>
                </div>
                <div className="toolbar-nav">
                  <button type="button" onClick={() => setSelectedDate(shiftSelectedDate(selectedDate, view, -1))}>上一页</button>
                  <button type="button" onClick={() => setSelectedDate(today)}>今天</button>
                  <button type="button" onClick={() => setSelectedDate(shiftSelectedDate(selectedDate, view, 1))}>下一页</button>
                </div>
              </div>
            </section>

            <CalendarView
              view={view}
              selectedDate={selectedDate}
              today={today}
              plans={state.plans}
              members={state.members}
              weekMatrix={weekMatrix}
              monthSummary={monthSummary}
              currentTimeLine={currentTimeLine}
              conflictingPlanIds={conflictingPlanIds}
              onSelectDate={setSelectedDate}
              onEditPlan={editPlan}
            />

            <section className="plan-strip">
              {visiblePlans.map((plan) => (
                <article className={`plan-card ${conflictingPlanIds.has(plan.id) ? 'has-conflict' : ''}`} key={plan.id}>
                  <div className="plan-time">
                    <strong>{plan.date}</strong>
                    <span>{plan.startTime}-{plan.endTime}</span>
                  </div>
                  <div className="plan-body">
                    <div className="plan-title-row">
                      <h3>{plan.title}</h3>
                      <span className={`badge status-${plan.status}`}>{plan.status}</span>
                      {plan.reminderEnabled ? <span className="badge conflict">提醒</span> : null}
                    </div>
                    <p>{plan.tag} · {plan.priority === 'high' ? '高优先级' : plan.priority === 'low' ? '低优先级' : '普通优先级'}</p>
                    {plan.notes ? <p className="muted">{plan.notes}</p> : null}
                  </div>
                  <div className="plan-actions">
                    <button type="button" onClick={() => editPlan(plan)}>编辑</button>
                    {plan.status !== 'done' && plan.status !== 'cancelled' ? (
                      <button type="button" onClick={() => advanceStatus(plan)}>推进</button>
                    ) : null}
                    {plan.status !== 'cancelled' ? <button type="button" onClick={() => updatePlan(plan.id, { status: 'cancelled' })}>取消</button> : null}
                  </div>
                </article>
              ))}
              {visiblePlans.length === 0 ? <div className="empty-state">当前视图下没有计划。</div> : null}
            </section>
          </>
        )}
        rail={(
          <>
            <ActivityFeed items={activityItems} />
            <ReminderPanel
              reminders={reminderQueue}
              browserNotificationEnabled={browserNotificationsEnabled}
              onEnableBrowserNotifications={enableBrowserNotifications}
            />
            <IntakePanel
              members={state.members}
              referenceDate={selectedDate}
              providerStatus={providerStatus}
              onDraftReady={openDraft}
            />
            <AttentionPanel
              selectedMember={selectedMember}
              relatedPlans={relatedPlans}
              conflictGroups={conflictGroups}
              plans={state.plans}
              members={state.members}
              onEditPlan={editPlan}
              intakeSlot={null}
            />
          </>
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
