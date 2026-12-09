import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../constants/colors';
import { naira } from '../constants/data';
import { BudgetPeriod, ExpenseRecord, listBudgets, listExpenses, saveBudget } from '../lib/studentApi';
import { getDashboardMetrics, getStudentDashboard } from '../lib/dashboard';
import { Card, ProgressRow, SectionTitle, Segmented } from './parts';

const PERIODS = ['Monthly', 'Weekly', 'Yearly'] as const;
type Period = (typeof PERIODS)[number];

const COLORS = [colors.dark, colors.purple, colors.lime, colors.amber];

const shortNaira = (n: number) => '₦' + Math.round(n / 1000) + 'k';

function Donut({ label, breakdown }: { label: string; breakdown: { label: string; pct: number; color: string }[] }) {
  const size = 104;
  const stroke = 18;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        {breakdown.map((seg, index) => {
          const len = (c * seg.pct) / 100;
          const offset = breakdown.slice(0, index).reduce((sum, item) => sum + (c * item.pct) / 100, 0);
          return (
            <Circle
              key={seg.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={seg.color}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
            />
          );
        })}
      </Svg>
      <View style={styles.donutCenter} pointerEvents="none">
        <Text style={styles.donutLabel}>{label}</Text>
      </View>
    </View>
  );
}

export function BudgetPlanner({ onBack }: { onBack: () => void }) {
  const [period, setPeriod] = useState<Period>('Monthly');
  const [budget, setBudget] = useState(0);
  const [total, setTotal] = useState(0);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [monthlyPlan, setMonthlyPlan] = useState(0);
  const [amountInput, setAmountInput] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [loadingError, setLoadingError] = useState('');
  const [loadedPeriod, setLoadedPeriod] = useState<BudgetPeriod | null>(null);

  const periodValue = period.toLowerCase() as BudgetPeriod;
  const breakdown = expenses.reduce<{ label: string; amount: number }[]>((acc, expense) => {
    const found = acc.find((item) => item.label === expense.category);
    if (found) found.amount += expense.amount;
    else acc.push({ label: expense.category, amount: expense.amount });
    return acc;
  }, []).map((item, index) => ({ ...item, pct: total > 0 ? Math.round((item.amount / total) * 100) : 0, color: COLORS[index % COLORS.length] }));

  const loadBudgetData = useCallback(async () => {
    try {
      const [budgets, expenseData, dashboard] = await Promise.all([listBudgets(), listExpenses(periodValue), getStudentDashboard()]);
      const selectedBudget = budgets.budgets.find((item) => item.period === periodValue);
      setBudget(selectedBudget?.amount ?? 0);
      setExpenses(expenseData.expenses ?? []);
      setTotal(expenseData.totalSpent);
      setMonthlyPlan(getDashboardMetrics(dashboard).monthlyPlan);
      setLoadingError('');
      setLoadedPeriod(periodValue);
    } catch (e) { setLoadingError(e instanceof Error ? e.message : 'Could not load budget data.'); }
  }, [periodValue]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- Fetching server data on period changes is required to keep this view current.
  useEffect(() => { void loadBudgetData(); }, [loadBudgetData]);

  async function submitBudget() {
    const amount = Number(amountInput.replace(/,/g, ''));
    if (!Number.isFinite(amount) || amount <= 0) { Alert.alert('Enter a valid budget', 'Use a number greater than zero.'); return; }
    try { await saveBudget(periodValue, amount); setBudget(amount); setEditOpen(false); setAmountInput(''); }
    catch (e) { Alert.alert('Could not save budget', e instanceof Error ? e.message : 'Please try again.'); }
  }

  const scaledTotal = total;
  const cap = budget;
  const percent = cap ? Math.round((scaledTotal / cap) * 100) : 0;
  const dataLoaded = loadedPeriod === periodValue;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.topRow}>
          <Pressable onPress={onBack} hitSlop={12} accessibilityLabel="Go back">
            <Ionicons name="chevron-back" size={22} color={colors.ink} />
          </Pressable>
          <Text style={styles.title}>Budget Planner</Text>
        </View>

        <View style={{ marginTop: 14 }}>
          <Segmented options={PERIODS} value={period} onChange={setPeriod} />
        </View>

        {/* Budget card */}
        <Card style={{ marginTop: 14 }}>
          <View style={styles.cardHead}>
            <View style={styles.cardHeadLeft}>
              <View style={styles.smallIcon}>
                <Ionicons name="wallet-outline" size={14} color={colors.dark} />
              </View>
              <Text style={styles.cardTitle}>Your {period} Budget</Text>
            </View>
            <Pressable
              style={styles.setPill}
              onPress={() => { setAmountInput(budget ? String(budget) : ''); setEditOpen(true); }}
            >
              <Text style={styles.setPillText}>Set Budget</Text>
            </Pressable>
          </View>
          <View style={styles.amountRow}>
            <Text style={styles.amount}>{dataLoaded ? naira(scaledTotal) : loadingError ? '—' : 'Loading…'}</Text>
            <Text style={styles.amountOf}> / {dataLoaded ? (cap ? naira(cap) : 'Set a budget') : '—'}</Text>
          </View>
          {dataLoaded && <ProgressRow percent={percent} />}
          {loadingError ? (
            <Pressable onPress={() => { void loadBudgetData(); }} accessibilityRole="button">
              <Text style={styles.small}>{loadingError} Tap to retry.</Text>
            </Pressable>
          ) : (
            <Text style={styles.small}>{dataLoaded ? 'Actual expenses recorded' : 'Loading expenses and budget…'}</Text>
          )}
          {dataLoaded && <Text style={[styles.small, { marginTop: 4 }]}>Monthly savings plan: {naira(monthlyPlan)}</Text>}
        </Card>

        {/* Spending breakdown */}
        <Card style={{ marginTop: 14 }}>
          <Text style={styles.cardTitle}>Spending Breakdown</Text>
          <View style={styles.breakRow}>
            <Donut label={shortNaira(scaledTotal)} breakdown={breakdown} />
            <View style={styles.legend}>
              {breakdown.map((seg) => (
                <View key={seg.label} style={styles.legendRow}>
                  <View style={[styles.dot, { backgroundColor: seg.color }]} />
                  <Text style={styles.legendLabel}>{seg.label}</Text>
                  <Text style={styles.legendPct}>{seg.pct}%</Text>
                  <Text style={styles.legendAmount}>{naira(seg.amount)}</Text>
                </View>
              ))}
            </View>
          </View>
        </Card>

        {/* Popular lessons */}
        <SectionTitle>Popular Lessons</SectionTitle>
        <Card style={{ paddingVertical: 4 }}>
          <Text style={styles.lessonMeta}>Browse live lessons from the Learn tab.</Text>
        </Card>

        {/* Tip */}
        <View style={styles.tip}>
          <View style={styles.tipIcon}>
            <Ionicons name="bulb-outline" size={16} color={colors.brand} />
          </View>
          <Text style={styles.tipText}>
            You’re on track! Keep your spending within budget to reach your goals faster.
          </Text>
        </View>
      </ScrollView>
      <Modal visible={editOpen} transparent animationType="slide" onRequestClose={() => setEditOpen(false)}>
        <View style={styles.modalBackdrop}><View style={styles.modalCard}>
          <Text style={styles.cardTitle}>Set {period.toLowerCase()} budget</Text>
          <TextInput value={amountInput} onChangeText={setAmountInput} keyboardType="numeric" placeholder="Amount in naira" style={styles.input} />
          <View style={styles.modalActions}>
            <Pressable onPress={() => setEditOpen(false)}><Text style={styles.small}>Cancel</Text></Pressable>
            <Pressable onPress={submitBudget} style={styles.saveButton}><Text style={styles.saveText}>Save budget</Text></Pressable>
          </View>
        </View></View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32 },

  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 17, fontWeight: '600', color: colors.ink },

  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardHeadLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  smallIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 13, fontWeight: '600', color: colors.ink },
  setPill: { backgroundColor: colors.tint, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  setPillText: { fontSize: 11, fontWeight: '700', color: colors.brand },

  amountRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 10 },
  amount: { fontSize: 24, fontWeight: '800', color: colors.ink },
  amountOf: { fontSize: 12, color: colors.muted, marginBottom: 3 },
  small: { fontSize: 11, color: colors.muted, marginTop: 10 },

  breakRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14 },
  donutCenter: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  donutLabel: { fontSize: 14, fontWeight: '800', color: colors.ink },
  legend: { flex: 1, gap: 9 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { flex: 1, fontSize: 11, color: colors.ink },
  legendPct: { fontSize: 11, color: colors.muted, width: 32, textAlign: 'right' },
  legendAmount: { fontSize: 11, fontWeight: '700', color: colors.ink, width: 66, textAlign: 'right' },

  lessonRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 4 },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  lessonIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  lessonTitle: { fontSize: 13, fontWeight: '600', color: colors.ink },
  lessonMeta: { fontSize: 11, color: colors.muted, marginTop: 2 },

  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.tint,
    borderWidth: 1,
    borderColor: '#CFE8DA',
    borderRadius: 14,
    padding: 12,
    marginTop: 16,
  },
  tipIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipText: { flex: 1, fontSize: 12, color: colors.ink, lineHeight: 17 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 24 },
  modalCard: { backgroundColor: colors.white, borderRadius: 16, padding: 18, gap: 14 },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: 10, padding: 12, color: colors.ink },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  saveButton: { backgroundColor: colors.brand, borderRadius: 9, paddingHorizontal: 14, paddingVertical: 9 },
  saveText: { color: colors.white, fontWeight: '700' },
});
