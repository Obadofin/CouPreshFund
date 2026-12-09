import { useFocusEffect, useRouter } from 'expo-router';
import {
  Bell,
  ChevronRight,
  CircleHelp,
  GraduationCap,
  Lock,
  LogOut,
  LucideIcon,
  User,
  Users,
} from 'lucide-react-native';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../../components/growthUi';
import { Card } from '../../components/parts';
import { colors } from '../../constants/colors';
import { useStudentDashboard } from '../../lib/dashboard';
import { getStudentProfile } from '../../lib/studentApi';
import { useCallback, useState } from 'react';
import { logout } from '../../lib/auth';

const MENU: { label: string; Icon: LucideIcon }[] = [
  { label: 'Personal Information', Icon: User },
  { label: 'Graduation Plan', Icon: GraduationCap },
  { label: 'Privacy & Data', Icon: Lock },
  { label: 'Supporters & Family', Icon: Users },
  { label: 'Notifications', Icon: Bell },
  { label: 'Help & Support', Icon: CircleHelp },
];

export default function Profile() {
  const router = useRouter();
  const { dashboard } = useStudentDashboard();
  const [student, setStudent] = useState<{ fullName: string; email: string; phone: string | null } | null>(null);
  const [profileError, setProfileError] = useState('');

  useFocusEffect(useCallback(() => {
    getStudentProfile().then((data) => setStudent(data.student)).catch((e: unknown) =>
      setProfileError(e instanceof Error ? e.message : 'Could not load profile.'));
  }, []));

  const nameParts = (student?.fullName ?? dashboard?.student.fullName ?? '').trim().split(/\s+/).filter(Boolean);
  const initials = nameParts.length > 1 ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}` : nameParts[0]?.slice(0, 2) ?? '';

  function openMenu(label: string) {
    if (label === 'Graduation Plan') { router.navigate('/goal-setup'); return; }
    if (label === 'Notifications') { router.navigate('/tabs/notifications'); return; }
    if (label === 'Supporters & Family') { router.navigate('/tabs/learn'); return; }
    if (label === 'Personal Information') {
      Alert.alert('Personal Information', `Name: ${student?.fullName ?? 'Loading'}\nEmail: ${student?.email ?? 'Loading'}\nPhone: ${student?.phone || 'Not provided'}`);
      return;
    }
    Alert.alert('Not available', `${label} is not provided by the student API yet.`);
  }

  const confirmLogout = () =>
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Header title="Profile & Settings" onBack={() => router.navigate('/tabs/home')} />

        {/* User card */}
        <Card style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials.toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{student?.fullName ?? (profileError ? 'Profile unavailable' : 'Loading profile…')}</Text>
            <Text style={styles.member}>{student?.email ?? ''}</Text>
            <View style={styles.level}>
              <Text style={styles.levelText}>{dashboard?.onboarding?.level ?? 'Student'}</Text>
            </View>
          </View>
        </Card>

        {/* Menu */}
        <Card style={styles.menu}>
          {MENU.map(({ label, Icon }) => (
            <View key={label}>
              <Pressable
                style={styles.row}
                onPress={() => openMenu(label)}
                accessibilityRole="button"
              >
                <Icon size={20} color={colors.ink} strokeWidth={1.8} />
                <Text style={styles.label}>{label}</Text>
                <ChevronRight size={16} color={colors.muted} />
              </Pressable>
              <View style={styles.sep} />
            </View>
          ))}

          <Pressable style={styles.row} onPress={confirmLogout} accessibilityRole="button">
            <LogOut size={20} color={colors.error} strokeWidth={1.8} />
            <Text style={[styles.label, { color: colors.error }]}>Log Out</Text>
          </Pressable>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { padding: 16, paddingBottom: 32 },

  userCard: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12, padding: 16 },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 19, fontWeight: '800', color: colors.white },
  name: { fontSize: 16, fontWeight: '800', color: colors.ink },
  member: { fontSize: 11, color: colors.muted, marginTop: 2 },
  level: {
    alignSelf: 'flex-start',
    backgroundColor: colors.purpleTint,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 6,
  },
  levelText: { fontSize: 10, fontWeight: '700', color: colors.purple },

  menu: { marginTop: 14, paddingVertical: 4, paddingHorizontal: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 15, paddingHorizontal: 12 },
  label: { flex: 1, fontSize: 13.5, color: colors.ink },
  sep: { height: 1, backgroundColor: colors.line, marginHorizontal: 12 },
});
