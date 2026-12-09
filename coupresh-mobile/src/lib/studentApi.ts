import { api } from './api';

export type BudgetPeriod = 'weekly' | 'monthly' | 'yearly';
export type BudgetRecord = { period: BudgetPeriod; amount: number; updatedAt: string };
export type ExpenseRecord = { id: string; amount: number; category: string; occurredOn: string; note: string | null };
export type LessonRecord = { id: string; title: string; category: string; durationMinutes: number; summary: string; icon?: string; content?: string | string[]; isPublished?: boolean };
export type LessonProgressRecord = { lessonId: string; progressPercent: number; completedAt: string | null; isCompleted: boolean };
export type ChallengeSummary = {
  id: string;
  title: string;
  category: string;
  icon?: string;
  summary: string;
  rewardPoints: number;
  stepCount: number;
};
export type ChallengeRecord = {
  id: string;
  title: string;
  steps: string[];
  rewardPoints: number;
  summary: string;
  category?: string;
  icon?: string;
};
export type ChallengeProgressRecord = { challengeId: string; progressPercent: number; completedSteps: string[]; completedAt: string | null; isCompleted: boolean };
export type GuardianInvitation = { id: string; guardianName: string | null; code?: string; expiresAt: string; createdAt?: string; status: string };
export type StudentNotification = { id: string; title: string; message: string; stageDays?: number; emailStatus?: string; readAt: string | null; createdAt: string };
export type Opportunity = { id: string; title: string; type: string; location: string; detail: string; description: string; icon?: string };

export const listBudgets = () => api<{ budgets: BudgetRecord[] }>('/students/me/budgets');
export const saveBudget = (period: BudgetPeriod, amount: number) => api('/students/me/budgets/' + period, { method: 'PUT', body: { amount } });
export const listExpenses = (period: BudgetPeriod = 'monthly') => api<{
  period: BudgetPeriod;
  totalSpent: number;
  totalsByCategory: Record<string, number>;
  expenses: ExpenseRecord[];
}>('/students/me/expenses?period=' + period);
export const recordExpense = (expense: { amount: number; category: string; occurredOn: string; note?: string }) => api('/students/me/expenses', { method: 'POST', body: expense });
export async function listLessons() {
  const data = await api<{ lessons: LessonRecord[] }>('/learning/lessons');
  return {
    lessons: data.lessons.filter((lesson) => lesson.isPublished !== false && !/just a test/i.test(`${lesson.title} ${lesson.summary}`)),
  };
}
export const getLesson = (id: string) => api<{ lesson: LessonRecord }>(`/learning/lessons/${encodeURIComponent(id)}`);
export const listLessonProgress = () => api<{ progress: LessonProgressRecord[] }>('/students/me/learning/progress');
export const saveLessonProgress = (id: string, progressPercent: number) => api<{ message: string; progress: LessonProgressRecord }>(`/students/me/learning/progress/${encodeURIComponent(id)}`, { method: 'PUT', body: { progressPercent } });
export const listChallenges = () => api<{ challenges: ChallengeSummary[] }>('/skills/challenges');
export const getChallenge = (id: string) => api<{ challenge: ChallengeRecord }>(`/skills/challenges/${encodeURIComponent(id)}`);
export const getChallengeProjects = () => api<{ projects: ChallengeProgressRecord[]; totalCompleted: number; pointsEarned: number }>('/students/me/skills/projects');
export const saveChallengeProgress = (id: string, completedSteps: string[]) => api<{ message: string; progress: ChallengeProgressRecord }>(`/students/me/skills/projects/${encodeURIComponent(id)}`, { method: 'PUT', body: { completedSteps } });
export const listGuardianInvitations = () => api<{ invitations: GuardianInvitation[] }>('/students/me/guardian-invitations');
export const createGuardianInvitation = () => api<{ invitation: GuardianInvitation; message: string }>('/students/me/guardian-invitations', { method: 'POST' });
export const getPoints = () => api<{ points?: number; balance?: number; tier?: string }>('/students/me/points');
export const listOpportunities = () => api<{ opportunities: Opportunity[] }>('/opportunities');
export const listNotifications = () => api<{ unreadCount: number; notifications: StudentNotification[] }>('/students/me/notifications');
export const markNotificationRead = (id: string) => api(`/students/me/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' });
export const getStudentProfile = () => api<{ student: { id: string; fullName: string; email: string; phone: string | null } }>('/auth/me');
