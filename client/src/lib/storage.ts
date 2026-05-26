import { initialState } from '../data/seed';
import type { AppState } from '../types';

const STORAGE_KEY = 'xz-app:v1';

export function loadAppState(): { state: AppState; error: string | null } {
  if (typeof window === 'undefined') return { state: initialState, error: null };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: initialState, error: null };

    const parsed = JSON.parse(raw) as AppState;
    type LegacyPlan = Partial<AppState['plans'][number]>;
    return {
      state: {
        ...parsed,
        plans: parsed.plans.map((plan) => {
          const legacyPlan = plan as LegacyPlan;
          return {
            ...plan,
            reminderEnabled: legacyPlan.reminderEnabled ?? false,
            reminderMinutesBefore: legacyPlan.reminderMinutesBefore ?? 0,
            reminderChannel: legacyPlan.reminderChannel ?? 'in-app'
          };
        })
      },
      error: null
    };
  } catch {
    return { state: initialState, error: '本地数据读取失败，已恢复为示例数据。' };
  }
}

export function saveAppState(state: AppState): string | null {
  if (typeof window === 'undefined') return null;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch {
    return '本地数据保存失败，请检查浏览器存储权限。';
  }
}

export function resetAppState(): AppState {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }

  return initialState;
}
