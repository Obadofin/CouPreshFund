import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../../components/growthUi';
import { Card, ProgressRow, SectionTitle } from '../../components/parts';
import { colors } from '../../constants/colors';
import { naira } from '../../constants/data';
import { getDashboardMetrics, useStudentDashboard } from '../../lib/dashboard';
import { listOpportunities, Opportunity } from '../../lib/studentApi';

export default function Future() {
  const router = useRouter();
  const { dashboard, loading, error, refresh } = useStudentDashboard();
  const metrics = dashboard ? getDashboardMetrics(dashboard) : null;
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [opportunitiesLoading, setOpportunitiesLoading] = useState(true);
  const [opportunitiesError, setOpportunitiesError] = useState('');

  useEffect(() => {
    let active = true;
    listOpportunities().then(({ opportunities: items }) => {
      if (!active) return;
      // The current backend seed labels these entries as samples; keep them off the real opportunities screen.
      setOpportunities(items.filter((item) => !/sample/i.test(`${item.title} ${item.detail} ${item.description}`)));
    }).catch((e: unknown) => {
      if (active) setOpportunitiesError(e instanceof Error ? e.message : 'Could not load opportunities.');
    }).finally(() => { if (active) setOpportunitiesLoading(false); });
    return () => { active = false; };
  }, []);

  const nextStep = !dashboard
    ? 'Your graduation plan is unavailable until your account loads.'
    : !dashboard.onboarding
      ? 'Set your graduation goal and plan.'
      : metrics && metrics.goal > 0 && metrics.saved >= metrics.goal
        ? 'You have reached your graduation savings goal.'
        : 'Keep building your graduation savings.';

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Header title="My Future" onBack={() => router.navigate('/tabs/home')} />
        <Text style={styles.title}>Your graduation journey</Text>
        <Text style={styles.subtitle}>Progress and opportunities from your CoupreshFund account.</Text>

        {(loading || opportunitiesLoading) && <Text style={styles.note}>Loading your backend data…</Text>}
        {!!error && <Pressable onPress={refresh}><Text style={styles.error}>{error} Tap to retry.</Text></Pressable>}
        {!!opportunitiesError && <Text style={styles.error}>{opportunitiesError}</Text>}

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Graduation savings progress</Text>
          {!metrics ? (
            <Text style={styles.note}>Your account savings will appear here when the dashboard loads.</Text>
          ) : !metrics.goal ? (
            <Text style={styles.note}>No graduation goal is saved yet.</Text>
          ) : (
            <>
              <View style={styles.amountRow}>
                <Text style={styles.amount}>{naira(metrics.saved)}</Text>
                <Text style={styles.amountOf}> / {naira(metrics.goal)}</Text>
              </View>
              <ProgressRow percent={metrics.percent} />
              <Text style={styles.note}>{metrics.percent}% of your saved graduation goal</Text>
              <Text style={styles.note}>{metrics.next ? `Next milestone: ${naira(metrics.next.amount)}` : 'All savings milestones reached.'}</Text>
            </>
          )}
        </Card>

        <SectionTitle>Your next step</SectionTitle>
        <Card style={styles.card}>
          <Text style={styles.nextText}>{nextStep}</Text>
          <Pressable style={styles.button} onPress={() => router.navigate(dashboard?.onboarding ? '/tabs/money' : '/goal-setup')} accessibilityRole="button">
            <Text style={styles.buttonText}>{dashboard?.onboarding ? 'View graduation fund' : 'Set up graduation goal'}</Text>
          </Pressable>
        </Card>

        <SectionTitle>Opportunities</SectionTitle>
        {opportunities.map((item) => (
          <Card key={item.id} style={styles.opportunity}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.note}>{item.type} · {item.location}</Text>
            <Text style={styles.note}>{item.detail}</Text>
          </Card>
        ))}
        {!opportunitiesLoading && !opportunitiesError && opportunities.length === 0 && (
          <Text style={styles.note}>The backend has no live opportunity listings yet.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '800', color: colors.ink, lineHeight: 28, marginTop: 14 },
  subtitle: { fontSize: 12, color: colors.muted, lineHeight: 17, marginTop: 8, marginBottom: 12 },
  card: { marginTop: 12, padding: 16 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.ink },
  amountRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 12 },
  amount: { fontSize: 24, fontWeight: '800', color: colors.ink },
  amountOf: { fontSize: 12, color: colors.muted, marginBottom: 3 },
  note: { fontSize: 12, color: colors.muted, lineHeight: 17, marginTop: 8 },
  error: { fontSize: 12, color: colors.error, lineHeight: 17, marginTop: 10 },
  nextText: { fontSize: 13, color: colors.ink, lineHeight: 19 },
  button: { alignSelf: 'flex-start', backgroundColor: colors.forest, borderRadius: 9, paddingHorizontal: 14, paddingVertical: 10, marginTop: 12 },
  buttonText: { fontSize: 12, fontWeight: '700', color: colors.white },
  opportunity: { marginTop: 10, padding: 14 },
});
