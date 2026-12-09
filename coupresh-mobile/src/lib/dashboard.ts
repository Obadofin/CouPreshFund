import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { Activity } from '../constants/data';
import { api } from './api';

export type DashboardGoal = {
  institution: string;
  course: string;
  level: string;
  graduationYear: number;
  goalAmount: number;
  purpose: string;
  contribution: number;
  cadence: 'weekly' | 'monthly' | 'yearly';
};

export type DashboardContribution = {
  id: string;
  amount: number;
  note: string | null;
  source: string;
  contributor: string | null;
  createdAt: string;
};

export type StudentDashboard = {
  student: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
  };
  onboarding: DashboardGoal | null;
  savings: {
    totalSaved: number;
    goalAmount: number | null;
    remainingAmount: number | null;
    progressPercent: number | null;
    monthlyPlanAmount: number | null;
    recentContributions: DashboardContribution[];
  };
};

export type DashboardMetrics = {
  firstName: string;
  initials: string;
  saved: number;
  goal: number;
  percent: number;
  monthlyPlan: number;
  savingPlan: string;
  graduationLabel: string;
  milestones: { percent: number; amount: number; reached: boolean }[];
  next: { percent: number; amount: number; reached: boolean } | null;
  activities: Activity[];
};

export async function getStudentDashboard(): Promise<StudentDashboard> {
  return api<StudentDashboard>('/students/me/dashboard');
}

export function getDashboardMetrics(data: StudentDashboard): DashboardMetrics {
  const saved = Math.max(0, data.savings.totalSaved ?? 0);
  const goal = Math.max(0, data.onboarding?.goalAmount ?? data.savings.goalAmount ?? 0);
  const rawPercent = data.savings.progressPercent ?? (goal > 0 ? (saved / goal) * 100 : 0);
  const percent = Math.max(0, Math.min(100, Math.round(rawPercent)));
  const cadence = data.onboarding?.cadence;
  const contribution = data.onboarding?.contribution ?? 0;
  const monthlyPlan =
    data.savings.monthlyPlanAmount ??
    (cadence === 'weekly' ? contribution * 4.345 : cadence === 'yearly' ? contribution / 12 : contribution);
  const milestones = goal
    ? [40, 60, 80, 100].map((threshold) => ({
        percent: threshold,
        amount: Math.round((goal * threshold) / 100),
        reached: saved >= Math.round((goal * threshold) / 100),
      }))
    : [];
  const activities = (data.savings.recentContributions ?? []).map((item) => ({
    id: item.id,
    title: item.note?.trim() || (item.contributor ? `Support from ${item.contributor}` : 'Savings contribution'),
    date: Number.isNaN(Date.parse(item.createdAt))
      ? 'Recent'
      : new Date(item.createdAt).toLocaleDateString(),
    amount: item.amount,
  }));

  const fullName = data.student.fullName.trim();
  const nameParts = fullName.split(/\s+/).filter(Boolean);
  const initials = nameParts.length > 1
    ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
    : nameParts[0]?.slice(0, 2) ?? '';

  return {
    firstName: nameParts[0] ?? 'there',
    initials: initials.toUpperCase(),
    saved,
    goal,
    percent,
    monthlyPlan: Math.max(0, Math.round(monthlyPlan)),
    savingPlan:
      data.onboarding && contribution > 0
        ? `${contribution.toLocaleString('en-US')} ${cadence} (about ${Math.round(monthlyPlan).toLocaleString('en-US')} per month)`
        : 'No savings plan yet',
    graduationLabel: data.onboarding ? String(data.onboarding.graduationYear) : 'Not set',
    milestones,
    next: milestones.find((milestone) => !milestone.reached) ?? null,
    activities,
  };
}

export function useStudentDashboard() {
  const [dashboard, setDashboard] = useState<StudentDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const refresh = useCallback(() => setReloadKey((current) => current + 1), []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      setError(null);

      getStudentDashboard()
        .then((data) => {
          if (active) setDashboard(data);
        })
        .catch((reason: unknown) => {
          if (active) {
            setError(reason instanceof Error ? reason.message : 'Could not load your dashboard.');
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });

      return () => {
        active = false;
      };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Changing reloadKey deliberately refreshes the focused dashboard.
    }, [reloadKey]),
  );

  return { dashboard, loading, error, refresh };
}
