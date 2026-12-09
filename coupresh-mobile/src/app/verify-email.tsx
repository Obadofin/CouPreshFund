import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthButton, AuthField, BrandLogo } from '../components/auth';
import { colors } from '../constants/colors';
import { ApiError } from '../lib/api';
import { resendVerification, verifyEmail } from '../lib/auth';

export default function VerifyEmail() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; emailSent?: string; verificationRequired?: string }>();
  const email = params.email ?? '';

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    params.emailSent === 'false'
      ? 'Your account was created, but the server reported that it could not send the code. Try Resend code. If it still does not arrive, the backend email service needs attention.'
      : params.verificationRequired === 'true'
        ? 'This account needs email verification before you can sign in. If you have not received a code, tap Resend code.'
        : null,
  );

  async function submit() {
    setError(null);
    setInfo(null);
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Enter the 6-digit code we sent to your email.');
      return;
    }
    setLoading(true);
    try {
      const result = await verifyEmail(email, code.trim());
      Alert.alert(
        'Email verified',
        result.authenticated ? 'Your account is verified and signed in.' : 'Your account is ready. Please sign in.',
        [
        {
          text: result.authenticated ? 'Continue' : 'Sign in',
          onPress: () => router.replace(result.authenticated ? '/tabs/home' : '/login'),
        },
      ]);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'We could not verify your email. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setError(null);
    setInfo(null);
    setResending(true);
    try {
      const result = await resendVerification(email);
      setInfo(
        result.emailSent === false
          ? 'The server could not send the code. Please try again later or contact support.'
          : result.message ?? 'A new code is on its way. Check your inbox and spam folder.',
      );
    } catch (e) {
      setError(e instanceof ApiError ? (e.status ? `${e.message} (HTTP ${e.status})` : e.message) : 'We could not send a new code. Please try again.');
    } finally {
      setResending(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <BrandLogo variant="light" width={132} />

          <Text style={styles.title}>Verify your email</Text>
          <Text style={styles.subtitle}>
            {email
              ? params.verificationRequired === 'true'
                ? `Your account needs verification. Request a code for ${email} below.`
                : `We sent a code to ${email}. Enter it below.`
              : 'Enter the code we sent to your email.'}
          </Text>

          <AuthField
            icon="key-outline"
            placeholder="Verification code"
            keyboardType="number-pad"
            maxLength={8}
            returnKeyType="done"
            value={code}
            onChangeText={setCode}
            onSubmitEditing={submit}
          />

          {error && <Text style={styles.error}>{error}</Text>}
          {info && <Text style={styles.info}>{info}</Text>}

          <AuthButton title="Verify email" onPress={submit} loading={loading} />

          <View style={styles.links}>
            <Pressable onPress={resend} disabled={resending} hitSlop={8} accessibilityRole="button">
              <Text style={styles.link}>{resending ? 'Sending…' : 'Resend code'}</Text>
            </Pressable>
            <Pressable onPress={() => router.replace('/register')} hitSlop={8} accessibilityRole="button">
              <Text style={styles.linkMuted}>Use a different email</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { padding: 20, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '800', color: colors.ink, marginTop: 14 },
  subtitle: { fontSize: 13, color: colors.muted, marginTop: 6, marginBottom: 22, lineHeight: 18 },
  error: { fontSize: 13, color: colors.error, marginBottom: 10 },
  info: { fontSize: 13, color: colors.primary, marginBottom: 10 },
  links: { alignItems: 'center', gap: 14, marginTop: 20 },
  link: { fontSize: 13, fontWeight: '700', color: colors.primary },
  linkMuted: { fontSize: 12, color: colors.muted },
});
