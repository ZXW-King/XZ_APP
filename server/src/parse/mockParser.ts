import type { ParsePlanRequest, ParsePlanResponse, StructuredPlanDraft } from '../../../shared/src/schema';

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateFromReference(referenceDate: string, text: string): string {
  const date = new Date(`${referenceDate}T00:00:00`);
  const weekdayMap: Array<[RegExp, number]> = [
    [/周一|星期一/, 1],
    [/周二|星期二/, 2],
    [/周三|星期三/, 3],
    [/周四|星期四/, 4],
    [/周五|星期五/, 5],
    [/周六|星期六/, 6],
    [/周日|星期日|周天|星期天/, 0]
  ];
  const match = weekdayMap.find(([pattern]) => pattern.test(text));
  if (!match) return referenceDate;

  const target = match[1];
  const current = date.getDay();
  const diff = (target - current + 7) % 7 || 7;
  date.setDate(date.getDate() + diff);
  return formatDate(date);
}

function extractStartTime(text: string): string {
  const hourMatch = text.match(/(\d{1,2})\s*[点:：]/);
  if (hourMatch) {
    let hour = Number(hourMatch[1]);
    if (/下午|晚上/.test(text) && hour < 12) hour += 12;
    return `${`${hour}`.padStart(2, '0')}:00`;
  }
  if (/下午三点/.test(text)) return '15:00';
  if (/上午九点/.test(text)) return '09:00';
  return '09:00';
}

function addHours(time: string, hoursToAdd: number): string {
  const [hour, minute] = time.split(':').map(Number);
  return `${`${(hour + hoursToAdd) % 24}`.padStart(2, '0')}:${`${minute}`.padStart(2, '0')}`;
}

export function parsePlanWithRules(request: ParsePlanRequest): ParsePlanResponse {
  const text = request.text.trim();
  const mentioned = request.members.filter((member) => text.includes(member.name));
  const owner = mentioned[0] ?? request.members[0];
  const related = mentioned.filter((member) => member.id !== owner?.id);
  const startTime = extractStartTime(text);
  const date = dateFromReference(request.referenceDate, text);
  const highPriority = /请假|比赛|家长会|医院|紧急/.test(text);
  const title = text
    .replace(/周[一二三四五六日天]|星期[一二三四五六日天]/g, '')
    .replace(/上午|下午|晚上/g, '')
    .replace(/[一二三四五六七八九十\d]{1,3}\s*[点:：]/g, '')
    .replace(owner?.name ?? '', '')
    .trim();

  const draft: StructuredPlanDraft = {
    title: title || '家庭计划',
    date,
    startTime,
    endTime: addHours(startTime, 2),
    ownerId: owner?.id ?? '',
    relatedMemberIds: related.map((member) => member.id),
    tag: /买|采购/.test(text) ? '采购' : /做饭|晚饭/.test(text) ? '家务' : '活动',
    priority: highPriority ? 'high' : 'normal',
    status: 'pending',
    notes: highPriority ? '智能录入建议：请提前确认安排和所需准备。' : '智能录入生成，请确认细节。'
  };

  const missingFields = [
    draft.ownerId ? '' : '负责人',
    draft.title ? '' : '标题',
    draft.date ? '' : '日期',
    draft.startTime ? '' : '开始时间'
  ].filter(Boolean);

  return {
    draft,
    summary: `${owner?.name ?? '家庭成员'}计划${draft.date} ${draft.startTime}处理：${draft.title}`,
    confidence: missingFields.length === 0 ? 0.82 : 0.58,
    missingFields
  };
}
