import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '../../components/ui';
import { colors } from '../../constants/colors';
import { getPoints } from '../../lib/studentApi';
import { ApiError } from '../../lib/api';

export default function Roadmap() {
  const router = useRouter();
  const [points, setPoints] = useState<number | null>(null);
  const [tier, setTier] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getPoints().then((data) => {
      if (!active) return;
      setPoints(data.points ?? data.balance ?? null);
      setTier(data.tier ?? null);
    }).catch((e: unknown) => {
      if (!active) return;
      setError(e instanceof ApiError && e.status === 401 ? 'Sign in to view your points and reward tier.' : e instanceof Error ? e.message : 'Could not load your points.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Logo />
          <Pressable onPress={() => router.navigate('/tabs/home')} hitSlop={12} style={styles.back} accessibilityLabel="Back to Home">
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
        </View>
        <View style={styles.body}>
          <Text style={styles.title}>Your rewards</Text>
          {loading && <Text style={styles.note}>Loading your points from the backend…</Text>}
          {!!error && <Text style={styles.note}>{error}</Text>}
          {points !== null && (
            <View style={styles.card}>
              <Text style={styles.points}>{points.toLocaleString()}</Text>
              <Text style={styles.label}>Points balance</Text>
              <Text style={styles.tier}>{tier ? `Current tier: ${tier}` : 'The backend has not assigned a reward tier.'}</Text>
            </View>
          )}
          {!loading && !error && points === null && <Text style={styles.note}>Points are not available from your account yet.</Text>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mint },
  scroll: { flex: 1, backgroundColor: colors.surface },
  scrollContent: { flexGrow: 1 },
  header: { backgroundColor: colors.mint, paddingHorizontal: 12, paddingTop: 8, paddingBottom: 36 },
  back: { marginTop: 12, alignSelf: 'flex-start' },
  body: { flex: 1, backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -24, padding: 16, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text, marginTop: 4 },
  card: { marginTop: 18, padding: 20, alignItems: 'center', borderRadius: 16, backgroundColor: colors.white },
  points: { fontSize: 34, fontWeight: '800', color: colors.text },
  label: { fontSize: 14, color: colors.gray, marginTop: 4 },
  tier: { fontSize: 14, fontWeight: '600', color: colors.brand, marginTop: 14 },
  note: { fontSize: 13, color: colors.gray, lineHeight: 19, marginTop: 12 },
});
