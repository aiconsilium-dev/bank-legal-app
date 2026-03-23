import type { User, ConsultHistory } from '../types';

const KEYS = {
  USER: 'blj_user',
  HISTORY: 'blj_history',
  CURRENT_CASE: 'blj_current_case',
  CURRENT_FORM: 'blj_current_form',
};

export const storage = {
  getUser(): User | null {
    const raw = localStorage.getItem(KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  },
  setUser(user: User): void {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },
  clearUser(): void {
    localStorage.removeItem(KEYS.USER);
  },

  getHistory(): ConsultHistory[] {
    const raw = localStorage.getItem(KEYS.HISTORY);
    return raw ? JSON.parse(raw) : [];
  },
  addHistory(entry: ConsultHistory): void {
    const history = storage.getHistory();
    const existing = history.findIndex(h => h.id === entry.id);
    if (existing >= 0) {
      history[existing] = entry;
    } else {
      history.unshift(entry);
    }
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(history.slice(0, 50)));
  },

  getCurrentCase(): string | null {
    return localStorage.getItem(KEYS.CURRENT_CASE);
  },
  setCurrentCase(caseId: string): void {
    localStorage.setItem(KEYS.CURRENT_CASE, caseId);
  },

  getCurrentForm(): Record<string, string> | null {
    const raw = localStorage.getItem(KEYS.CURRENT_FORM);
    return raw ? JSON.parse(raw) : null;
  },
  setCurrentForm(form: Record<string, string>): void {
    localStorage.setItem(KEYS.CURRENT_FORM, JSON.stringify(form));
  },
  clearCurrentSession(): void {
    localStorage.removeItem(KEYS.CURRENT_CASE);
    localStorage.removeItem(KEYS.CURRENT_FORM);
  }
};
