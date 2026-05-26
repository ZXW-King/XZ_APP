import type { AppState, PlanTemplate } from '../types';

const today = new Date().toISOString().slice(0, 10);
const now = new Date().toISOString();

export const defaultTemplates: PlanTemplate[] = [
  { id: 'tpl-pickup', name: '接送', title: '接送孩子', tag: '接送', durationMinutes: 45, priority: 'normal', notes: '确认地点和交通时间。' },
  { id: 'tpl-meeting', name: '家长会', title: '参加家长会', tag: '学校', durationMinutes: 90, priority: 'high', notes: '提前准备老师反馈问题。' },
  { id: 'tpl-shopping', name: '采购', title: '家庭采购', tag: '采购', durationMinutes: 60, priority: 'normal', notes: '检查家里缺少的物品。' },
  { id: 'tpl-game', name: '运动比赛', title: '观看孩子比赛', tag: '活动', durationMinutes: 120, priority: 'high', notes: '带水、相机和加油物品。' },
  { id: 'tpl-cooking', name: '做饭', title: '准备晚饭', tag: '家务', durationMinutes: 60, priority: 'normal', notes: '确认是否需要提前买菜。' },
  { id: 'tpl-leave', name: '请假陪伴', title: '请假陪伴孩子活动', tag: '请假', durationMinutes: 120, priority: 'high', notes: '确认工作安排和请假流程。' }
];

export const initialState: AppState = {
  familyName: '张家计划容器',
  members: [
    { id: 'dad', name: '爸爸', role: '容器创建者', color: '#2563eb' },
    { id: 'mom', name: '妈妈', role: '普通成员', color: '#db2777' },
    { id: 'son', name: '儿子', role: '普通成员', color: '#16a34a' }
  ],
  templates: defaultTemplates,
  plans: [
    {
      id: 'plan-game',
      title: '请假看儿子篮球赛',
      date: today,
      startTime: '15:00',
      endTime: '17:00',
      ownerId: 'dad',
      relatedMemberIds: ['son', 'mom'],
      tag: '活动',
      priority: 'high',
      status: 'pending',
      notes: '确认请假流程，妈妈准备饮料和相机。',
      reminderEnabled: true,
      reminderMinutesBefore: 30,
      reminderChannel: 'in-app',
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'plan-meeting',
      title: '项目会议',
      date: today,
      startTime: '15:30',
      endTime: '16:30',
      ownerId: 'dad',
      relatedMemberIds: [],
      tag: '工作',
      priority: 'normal',
      status: 'active',
      notes: '与篮球赛时间冲突，需调整。',
      reminderEnabled: false,
      reminderMinutesBefore: 0,
      reminderChannel: 'in-app',
      createdAt: now,
      updatedAt: now
    }
  ]
};
