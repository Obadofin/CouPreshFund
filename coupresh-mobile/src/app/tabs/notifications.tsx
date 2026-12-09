import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Header } from '../../components/growthUi';
import { Card } from '../../components/parts';
import { colors } from '../../constants/colors';
import { listNotifications, markNotificationRead, StudentNotification } from '../../lib/studentApi';

export default function Notifications() {
  const router = useRouter();
  const [items, setItems] = useState<StudentNotification[]>([]);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    listNotifications().then((data) => setItems(data.notifications)).catch((e: unknown) =>
      setError(e instanceof Error ? e.message : 'Could not load notifications.'));
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function markRead(item: StudentNotification) {
    if (item.readAt) return;
    try {
      await markNotificationRead(item.id);
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, readAt: new Date().toISOString() } : entry));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update notification.');
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Header title="Notifications" onBack={() => router.back()} />
        {!!error && <Pressable onPress={load}><Text style={styles.error}>{error} Tap to retry.</Text></Pressable>}
        {items.length === 0 && !error && <Text style={styles.empty}>No notifications yet.</Text>}
        {items.map((item) => (
          <Pressable key={item.id} onPress={() => markRead(item)} accessibilityRole="button">
            <Card style={[styles.card, !item.readAt && styles.unread]}>
              <View style={styles.row}>
                <Text style={styles.title}>{item.title}</Text>
                {!item.readAt && <View style={styles.dot} />}
              </View>
              <Text style={styles.message}>{item.message}</Text>
              <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32 },
  card: { marginTop: 12, padding: 14 },
  unread: { borderColor: colors.brand, borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 14, fontWeight: '700', color: colors.ink },
  message: { fontSize: 12, color: colors.ink, marginTop: 6 },
  date: { fontSize: 10, color: colors.muted, marginTop: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.brand },
  empty: { color: colors.muted, marginTop: 18, textAlign: 'center' },
  error: { color: colors.error, marginTop: 12 },
});
