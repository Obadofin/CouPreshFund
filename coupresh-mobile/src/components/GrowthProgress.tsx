import { Book, Briefcase, Coins, Target } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../constants/colors';
import { getChallengeProjects, getPoints, listChallenges, listLessonProgress, listLessons } from '../lib/studentApi';
import { ApiError } from '../lib/api';
import { Bar, Header, IconBox } from './growthUi';
import { Card, SectionTitle } from './parts';

type Count = { completed: number; total: number };

export function GrowthProgress({ onBack }: { onBack: () => void }) {
  const [points, setPoints] = useState<number | null>(null);
  const [lessons, setLessons] = useState<Count | null>(null);
  const [projects, setProjects] = useState<Count | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.allSettled([getPoints(), listLessonProgress(), listLessons(), getChallengeProjects(), listChallenges()])
      .then(([pointResult, lessonProgressResult, lessonsResult, projectResult, challengesResult]) => {
        if (!active) return;
        if (pointResult.status === 'fulfilled') {
          setPoints(pointResult.value.points ?? pointResult.value.balance ?? null);
        }
        if (lessonProgressResult.status === 'fulfilled' && lessonsResult.status === 'fulfilled') {
          setLessons({
            completed: lessonProgressResult.value.progress.filter((item) => item.isCompleted).length,
            total: lessonsResult.value.lessons.length,
          });
        }
        if (projectResult.status === 'fulfilled') {
          const total = challengesResult.status === 'fulfilled' ? challengesResult.value.challenges.length : projectResult.value.projects.length;
          setProjects({ completed: projectResult.value.totalCompleted, total });
        }
        const privateResults = [pointResult, lessonProgressResult, projectResult];
        if (privateResults.some((result) => result.status === 'rejected' && result.reason instanceof ApiError && result.reason.status === 401)) {
          setNeedsLogin(true);
        } else if (privateResults.some((result) => result.status === 'rejected')) {
          setError('Could not load all progress from the server.');
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const stats = [
    { id: 'lessons', label: 'Lessons completed', count: lessons, Icon: Book },
    { id: 'projects', label: 'Challenges completed', count: projects, Icon: Briefcase },
  ];

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Header title="My Growth Progress" onBack={onBack} />

        {loading && <Text style={styles.note}>Loading progress from your account…</Text>}
        {!!error && <Text style={styles.note}>{error}</Text>}
        {needsLogin && <Text style={styles.note}>Sign in to load your personal points and progress.</Text>}

        <View style={styles.pointsWrap}>
          <IconBox Icon={Coins} size={48} />
          <Text style={styles.points}>{points === null ? '—' : points.toLocaleString()}</Text>
          <Text style={styles.pointsLabel}>{points === null ? 'Points unavailable' : 'Points earned'}</Text>
        </View>

        <SectionTitle>Your Progress</SectionTitle>
        <Card style={{ paddingVertical: 16 }}>
          {stats.map(({ id, label, count, Icon }, index) => (
            <View key={id} style={[styles.row, index > 0 && { marginTop: 18 }]}>
              <IconBox Icon={Icon} size={36} />
              <View style={{ flex: 1 }}>
                <View style={styles.rowTop}>
                  <Text style={styles.label}>{label}</Text>
                  <Text style={styles.value}>{count ? `${count.completed}/${count.total}` : 'Sign in to view'}</Text>
                </View>
                {count && <View style={{ marginTop: 7 }}><Bar percent={count.total ? (count.completed / count.total) * 100 : 0} /></View>}
              </View>
              {id === 'projects' && <Target size={17} color={colors.muted} />}
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32 },
  pointsWrap: { alignItems: 'center', marginVertical: 24 },
  points: { fontSize: 34, fontWeight: '800', color: colors.ink, marginTop: 8 },
  pointsLabel: { fontSize: 13, fontWeight: '700', color: colors.brand, marginTop: 2 },
  note: { fontSize: 12, color: colors.muted, marginTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  label: { fontSize: 12, fontWeight: '600', color: colors.ink },
  value: { fontSize: 11, color: colors.muted },
});
