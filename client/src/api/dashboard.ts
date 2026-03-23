import apiClient from './client';

export interface ConsultItem {
  id: string;
  case_type: string;
  case_name: string;
  summary: string;
  status: 'active' | 'preview' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  type: string;
  message: string;
  detail: string;
  daysSince: number;
}

export const dashboardApi = {
  getDashboard: async () => {
    const res = await apiClient.get('/dashboard');
    return res.data as {
      recentConsults: ConsultItem[];
      notifications: Notification[];
      usage: { current: number; limit: number; period: string };
      stats: { active: number; completed: number; total: number };
    };
  },

  getReferences: async () => {
    const res = await apiClient.get('/references');
    return res.data as {
      references: Array<{
        id: string;
        title: string;
        case_type: string;
        summary: string;
        created_at: string;
        status: string;
      }>;
    };
  },
};
