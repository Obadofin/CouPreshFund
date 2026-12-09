import { Briefcase, ChevronRight, Lightbulb } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../constants/colors';
import { ApiError } from '../lib/api';
import { ChallengeProgressRecord, ChallengeSummary, getChallengeProjects, listChallenges } from '../lib/studentApi';
import { Header } from './growthUi';
import { Card, ProgressRow, Segmented } from './parts';

const SEGMENTS = ['Pathways', 'My Projects'] as const;
type Segment = (typeof SEGMENTS)[number];

export function GrowthSkills({ onBack }: { onBack: () => void }) {
  const [segment, setSegment] = useState<Segment>('Pathways');
  const [challenges, setChallenges] = useState<ChallengeSummary[]>([]);
  const [projects, setProjects] = useState<ChallengeProgressRecord[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.allSettled([listChallenges(), getChallengeProjects()]).then(([challengeResult, projectResult]) => {
      if (!active) return;
      if (challengeResult.status === 'fulfilled') setChallenges(challengeResult.value.challenges);
      else setError('Could not load challenges from the server.');
      if (projectResult.status === 'fulfilled') setProjects(projectResult.value.projects);
      else if (projectResult.reason instanceof ApiError && projectResult.reason.status === 401) setNeedsLogin(true);
      else setError('Could not load project progress from the server.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const categories = [...new Set(challenges.map((challenge) => challenge.category))];
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Header title="Skills & Entrepreneurship" onBack={onBack} />
        <View style={{ marginTop: 12 }}>
          <Segmented options={SEGMENTS} value={segment} onChange={setSegment} />
        </View>
        {loading && <Text style={styles.note}>Loading from the backend…</Text>}
        {!!error && <Text style={styles.note}>{error}</Text>}
        {needsLogin && <Text style={styles.note}>Sign in to see your saved project progress.</Text>}

        {segment === 'Pathways' ? (
          <View style={styles.list}>
            {categories.map((category) => {
              const items = challenges.filter((challenge) => challenge.category === category);
              const completed = projects?.filter((project) => items.some((item) => item.id === project.challengeId && project.isCompleted)).length;
              return (
                <Card key={category} style={styles.card}>
                  <View style={styles.icon}><Lightbulb size={22} color={colors.brand} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{category}</Text>
                    <Text style={styles.topics}>{items.map((item) => item.title).join(' · ')}</Text>
                    <Text style={styles.count}>{completed === undefined ? `${items.length} challenges` : `${completed}/${items.length} completed`}</Text>
                  </View>
                  <ChevronRight size={16} color={colors.muted} />
                </Card>
              );
            })}
            {!loading && challenges.length === 0 && <Text style={styles.note}>No challenges are available from the backend yet.</Text>}
          </View>
        ) : (
          <View style={styles.list}>
            {projects?.map((project) => {
              const challenge = challenges.find((item) => item.id === project.challengeId);
              return (
                <Card key={project.challengeId} style={styles.projectCard}>
                  <View style={styles.projectHeading}>
                    <Briefcase size={20} color={colors.brand} />
                    <Text style={styles.title}>{challenge?.title ?? project.challengeId}</Text>
                    <Text style={styles.count}>{project.progressPercent}%</Text>
                  </View>
                  <ProgressRow percent={project.progressPercent} />
                  <Text style={styles.topics}>{project.completedSteps.length} steps completed</Text>
                </Card>
              );
            })}
            {projects && projects.length === 0 && <Text style={styles.note}>No challenge projects yet. Start one from the Challenges tab.</Text>}
            {projects === null && !needsLogin && !loading && <Text style={styles.note}>Project progress is unavailable.</Text>}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32 },
  list: { gap: 12, marginTop: 14 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: colors.tint },
  projectCard: { gap: 10 },
  projectHeading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.ink },
  topics: { fontSize: 11, color: colors.muted, lineHeight: 16, marginTop: 4 },
  count: { fontSize: 11, fontWeight: '700', color: colors.brand },
  note: { fontSize: 12, color: colors.muted, lineHeight: 17, marginTop: 14 },
});
