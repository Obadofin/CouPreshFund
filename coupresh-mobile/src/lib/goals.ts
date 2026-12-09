import { api } from './api';

export const EDUCATION_LEVELS = [
  '100 level',
  '200 level',
  '300 level',
  '400 level',
  '500 level',
  '600 level',
] as const;

export type EducationLevel = (typeof EDUCATION_LEVELS)[number];
export type GoalCadence = 'weekly' | 'monthly' | 'yearly';

export type GoalPayload = {
  institution: string;
  course: string;
  level: EducationLevel;
  graduationYear: number;
  goalAmount: number;
  purpose: string;
  contribution: number;
  cadence: GoalCadence;
};

export async function saveGoal(goal: GoalPayload) {
  return api('/students/me/goal', { method: 'PUT', body: goal });
}
