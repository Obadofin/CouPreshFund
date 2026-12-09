import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityList, BellButton, Card, ProgressRow, SectionTitle } from '../../components/parts';
import { colors } from '../../constants/colors';
import { naira } from '../../constants/data';
import { getDashboardMetrics, useStudentDashboard } from '../../lib/dashboard';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const router = useRouter();
  const { dashboard, loading, error, refresh } = useStudentDashboard();
  const s = dashboard ? getDashboardMetrics(dashboard) : null;
  const openPlan = () => router.navigate('/tabs/money');
  const editGoal = () => router.navigate('/goal-setup');
  const nextStep = !s
    ? loading ? 'Loading your graduation plan…' : 'Your graduation plan is unavailable.'
    : !s.goal
    ? 'Set your graduation goal to get started.'
    : s.saved >= s.goal
      ? 'You have reached your graduation goal.'
      : `${naira(s.goal - s.saved)} left to reach your graduation goal.`;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Greeting */}
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.hello}>
              {greeting()}, {s?.firstName ?? 'there'}
            </Text>
            <Text style={styles.helloSub}>Your future is taking shape.</Text>
          </View>
          <BellButton />
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{s?.initials ?? ''}</Text>
          </View>
        </View>

        {loading && !dashboard && <Text style={styles.small}>Loading your dashboard…</Text>}
        {error && (
          <Pressable onPress={refresh} accessibilityRole="button">
            <Text style={styles.loadError}>{error} Tap to retry.</Text>
          </Pressable>
        )}

        {/* Journey hero */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Your Journey to Graduation</Text>
          <Text style={styles.heroMeta}>
            Expected graduation: {s?.graduationLabel ?? 'Loading'}
          </Text>
          <View style={styles.stageBadge}>
            <Text style={styles.stageBadgeText}>Current stage: {s?.goal ? 'Saving' : 'Goal setup'}</Text>
          </View>
          <Text style={styles.heroNext}>{nextStep}</Text>
        </View>

        {/* Graduation fund */}
        <Card style={{ marginTop: 14 }}>
          <Pressable style={styles.fundHead} onPress={openPlan}>
            <Text style={styles.fundTitle}>Graduation Fund</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
          <View style={styles.amountRow}>
            <Text style={styles.amount}>{s ? naira(s.saved) : loading ? 'Loading…' : '—'}</Text>
            <Text style={styles.amountOf}> / {s ? (s.goal ? naira(s.goal) : 'Goal not set') : '—'}</Text>
          </View>
          {s && <ProgressRow percent={s.percent} />}
          <Text style={styles.small}>
            Next milestone: {s ? (s.next ? naira(s.next.amount) : s.goal ? 'Goal reached' : 'Set a goal to see milestones') : '—'}
          </Text>
          <View style={styles.planRow}>
            <Text style={styles.planText}>
              Savings plan: {s ? s.savingPlan : loading ? 'Loading…' : '—'}
            </Text>
            <Pressable style={styles.viewBtn} onPress={editGoal} accessibilityRole="button">
              <Text style={styles.viewBtnText}>{s?.goal ? 'Edit Goal' : 'Set Goal'}</Text>
            </Pressable>
          </View>
        </Card>

        {/* Recent activity */}
        <SectionTitle>Recent Activity</SectionTitle>
        {s?.activities.length ? (
          <ActivityList items={s.activities} />
        ) : (
          <Text style={styles.small}>{s ? 'No contributions recorded yet.' : loading ? 'Loading activity…' : 'Activity is unavailable until your account loads.'}</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32 },

  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  hello: { fontSize: 20, fontWeight: '700', color: colors.ink },
  helloSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 12, fontWeight: '700', color: colors.white },

  hero: { backgroundColor: colors.forest, borderRadius: 16, padding: 14, marginTop: 16 },
  heroTitle: { fontSize: 15, fontWeight: '700', color: colors.white },
  heroMeta: { fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 8 },
  stageBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.lime,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 10,
  },
  stageBadgeText: { fontSize: 11, fontWeight: '700', color: '#053B22' },
  heroNext: { fontSize: 12, color: 'rgba(255,255,255,0.9)', marginTop: 12 },

  fundHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fundTitle: { fontSize: 13, fontWeight: '600', color: colors.ink },
  amountRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 6 },
  amount: { fontSize: 24, fontWeight: '800', color: colors.ink },
  amountOf: { fontSize: 12, color: colors.muted, marginBottom: 3 },
  small: { fontSize: 11, color: colors.muted, marginTop: 10 },
  loadError: { fontSize: 12, color: colors.error, marginTop: 10 },
  planRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  planText: { fontSize: 12, fontWeight: '600', color: colors.ink, flex: 1 },
  viewBtn: { backgroundColor: colors.forest, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  viewBtnText: { fontSize: 12, fontWeight: '700', color: colors.white },
});
