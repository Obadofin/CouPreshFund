import { useRouter } from 'expo-router';
import {
  Book,
  EllipsisVertical,
  LucideIcon,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GrowthChallenge } from '../../components/GrowthChallenge';
import { GrowthProgress } from '../../components/GrowthProgress';
import { GrowthSkills } from '../../components/GrowthSkills';
import { ChallengeBanner, GradientCard, Header, IconBox } from '../../components/growthUi';
import { Card, SectionTitle, Segmented } from '../../components/parts';
import { colors } from '../../constants/colors';
import { ApiError } from '../../lib/api';
import { ChallengeRecord, ChallengeSummary, ChallengeProgressRecord, getChallenge, getChallengeProjects, getLesson, LessonProgressRecord, LessonRecord, listChallenges, listLessonProgress, listLessons, saveChallengeProgress, saveLessonProgress } from '../../lib/studentApi';

const SEGMENTS = ['Lessons', 'Challenges', 'Library'] as const;
type Segment = (typeof SEGMENTS)[number];
type Screen = 'hub' | 'challenge' | 'progress' | 'skills';

const lessonIcon = (_lesson: LessonRecord): LucideIcon => Book;

export default function Growth() {
  const router = useRouter();
  const [segment, setSegment] = useState<Segment>('Lessons');
  // A small history so Back returns to the screen you came from
  const [stack, setStack] = useState<Screen[]>(['hub']);
  const [challenges, setChallenges] = useState<ChallengeSummary[]>([]);
  const [projects, setProjects] = useState<ChallengeProgressRecord[]>([]);
  const [selectedChallenge, setSelectedChallenge] = useState<ChallengeRecord | null>(null);
  const [challengeError, setChallengeError] = useState('');
  const [lessons, setLessons] = useState<LessonRecord[]>([]);
  const [lessonProgress, setLessonProgress] = useState<LessonProgressRecord[] | null>(null);
  const [lessonLoading, setLessonLoading] = useState(true);
  const [lessonError, setLessonError] = useState('');
  const [progressNeedsLogin, setProgressNeedsLogin] = useState(false);
  const screen = stack[stack.length - 1];

  const push = (s: Screen) => setStack((st) => [...st, s]);
  const pop = () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st));

  useEffect(() => {
    let active = true;
    listChallenges().then((data) => { if (active) setChallenges(data.challenges); })
      .catch((e: unknown) => { if (active) setChallengeError(e instanceof Error ? e.message : 'Could not load challenges.'); });
    getChallengeProjects().then((data) => { if (active) setProjects(data.projects); })
      .catch((e: unknown) => {
        if (!active) return;
        if (e instanceof ApiError && e.status === 401) setProgressNeedsLogin(true);
        else setChallengeError(e instanceof Error ? e.message : 'Could not load project progress.');
      });
    listLessons().then((data) => { if (active) setLessons(data.lessons); })
      .catch((e: unknown) => { if (active) setLessonError(e instanceof Error ? e.message : 'Could not load lessons.'); })
      .finally(() => { if (active) setLessonLoading(false); });
    listLessonProgress().then((data) => { if (active) setLessonProgress(data.progress); })
      .catch((e: unknown) => {
        if (active && e instanceof ApiError && e.status === 401) setProgressNeedsLogin(true);
      });
    return () => { active = false; };
  }, []);

  async function openLesson(lesson: LessonRecord) {
    try {
      const { lesson: detail } = await getLesson(lesson.id);
      const content = Array.isArray(detail.content) ? detail.content.join('\n\n') : detail.content;
      const body = [detail.summary, content].filter(Boolean).join('\n\n');
      const isComplete = lessonProgress?.find((item) => item.lessonId === lesson.id)?.isCompleted ?? false;
      Alert.alert(detail.title, body || 'Lesson content is not available yet.', [
        { text: 'Close', style: 'cancel' },
        ...(!isComplete ? [{ text: 'Mark complete', onPress: () => { void completeLesson(lesson.id); } }] : []),
      ]);
    } catch (e) {
      Alert.alert('Could not load lesson', e instanceof Error ? e.message : 'Please try again.');
    }
  }

  async function completeLesson(id: string) {
    try {
      const result = await saveLessonProgress(id, 100);
      setLessonProgress((current) => [...(current ?? []).filter((item) => item.lessonId !== id), result.progress]);
      Alert.alert('Progress saved', 'Your lesson progress was updated.');
    } catch (e) {
      Alert.alert('Could not save progress', e instanceof ApiError ? `${e.message} (HTTP ${e.status})` : 'Please sign in and try again.');
    }
  }

  async function continueChallenge() {
    if (!selectedChallenge) return;
    const existing = projects.find((item) => item.challengeId === selectedChallenge.id);
    const completed = existing?.completedSteps ?? [];
    const nextStep = selectedChallenge.steps.find((step) => !completed.includes(step));
    if (!nextStep) { Alert.alert('Challenge complete', 'You have completed every step.'); return; }
    try {
      const result = await saveChallengeProgress(selectedChallenge.id, [...completed, nextStep]);
      setProjects((current) => [...current.filter((item) => item.challengeId !== selectedChallenge.id), result.progress]);
      Alert.alert('Progress saved', nextStep);
    } catch (e) { Alert.alert('Could not save progress', e instanceof Error ? e.message : 'Please try again.'); }
  }

  async function openChallenge(challenge: ChallengeSummary) {
    setChallengeError('');
    try {
      const data = await getChallenge(challenge.id);
      setSelectedChallenge(data.challenge);
      push('challenge');
    } catch (e) {
      setChallengeError(e instanceof Error ? e.message : 'Could not load challenge details.');
    }
  }

  // Android back button goes back inside this tab first
  useEffect(() => {
    if (stack.length === 1) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      pop();
      return true;
    });
    return () => sub.remove();
  }, [stack.length]);

  if (screen === 'challenge' && selectedChallenge) return <GrowthChallenge onBack={pop} onStart={continueChallenge} challenge={selectedChallenge} progress={projects.find((item) => item.challengeId === selectedChallenge.id)} />;
  if (screen === 'progress') return <GrowthProgress onBack={pop} />;
  if (screen === 'skills') return <GrowthSkills onBack={pop} />;

  const openMenu = () =>
    Alert.alert('Learning Hub', undefined, [
      { text: 'My Growth Progress', onPress: () => push('progress') },
      { text: 'Cancel', style: 'cancel' },
    ]);

  // Library opens its own screen (Skills & Entrepreneurship) instead of switching the list
  const onSegment = (s: Segment) => (s === 'Library' ? push('skills') : setSegment(s));

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Header
          title="Learning Hub"
          onBack={() => router.navigate('/tabs/home')}
          right={
            <Pressable onPress={openMenu} hitSlop={12} accessibilityLabel="More options">
              <EllipsisVertical size={20} color={colors.ink} />
            </Pressable>
          }
        />

        <View style={{ marginTop: 12 }}>
          <Segmented options={SEGMENTS} value={segment} onChange={onSegment} />
        </View>

        {segment === 'Lessons' && (
          <>
            <GradientCard from="#0B5233" to="#1C8F59" style={styles.hero}>
              <Text style={styles.heroText}>{'Learn today. Build\ntomorrow.'}</Text>
              <View style={styles.heroIcon}>
                <Book size={28} color={colors.white} strokeWidth={2} />
              </View>
            </GradientCard>

            <SectionTitle>Lessons from the backend</SectionTitle>
            {!!lessonError && <Text style={styles.challengeNote}>{lessonError}</Text>}
            {progressNeedsLogin && <Text style={styles.challengeNote}>Sign in to see and save your lesson progress.</Text>}
            <Card style={{ paddingVertical: 4 }}>
              {lessons.map((lesson, i) => {
                const Icon = lessonIcon(lesson);
                const progress = lessonProgress?.find((item) => item.lessonId === lesson.id);
                return (
                  <Pressable
                    key={lesson.id}
                    style={[styles.lesson, i > 0 && styles.divider]}
                    onPress={() => { void openLesson(lesson); }}
                    accessibilityRole="button"
                  >
                    <IconBox Icon={Icon} bg={colors.purpleTint} fg={colors.purple} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.lessonTitle}>{lesson.title}</Text>
                      <Text style={styles.lessonMeta}>{`${lesson.durationMinutes} min • ${lesson.category}${progress ? ` • ${progress.progressPercent}%` : ''}`}</Text>
                    </View>
                    {progress?.isCompleted ? <Book size={16} color={colors.brand} /> : null}
                  </Pressable>
                );
              })}
              {!lessonLoading && lessons.length === 0 && <Text style={styles.challengeNote}>No published lessons are available from the backend yet.</Text>}
              {lessonLoading && <Text style={styles.challengeNote}>Loading lessons…</Text>}
            </Card>
          </>
        )}

        {segment === 'Challenges' && (
          <>
            <SectionTitle>Challenges</SectionTitle>
            {!!challengeError && <Text style={styles.challengeNote}>{challengeError}</Text>}
            {progressNeedsLogin && <Text style={styles.challengeNote}>Sign in to load and save your personal challenge progress.</Text>}
            {challenges.map((item) => (
              <View key={item.id} style={{ marginTop: 12 }}>
                <ChallengeBanner title={item.title} onPress={() => { void openChallenge(item); }} />
                <Text style={styles.challengeNote}>{item.summary || `${item.stepCount} steps`}</Text>
                <Text style={styles.challengeXp}>Earn {item.rewardPoints} points</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32 },

  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    minHeight: 112,
    marginTop: 12,
  },
  heroText: { fontSize: 17, fontWeight: '800', color: colors.white, lineHeight: 22 },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },

  continueTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  continueTitle: { flex: 1, fontSize: 12.5, fontWeight: '600', color: colors.ink },
  caption: { fontSize: 10, color: colors.muted, marginTop: 8 },

  lesson: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 4 },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  lessonTitle: { fontSize: 12.5, fontWeight: '600', color: colors.ink },
  lessonMeta: { fontSize: 10, color: colors.muted, marginTop: 2 },

  challengeNote: { fontSize: 12, color: colors.muted, lineHeight: 17, marginTop: 12 },
  challengeXp: { fontSize: 12, fontWeight: '700', color: colors.purple, marginTop: 8 },
});
