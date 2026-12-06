import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { C, RADIUS } from '../theme';

export function AppPage({ children }) {
  return <SafeAreaView style={styles.safe} edges={['top']}>{children}</SafeAreaView>;
}

export function PageHeader({ eyebrow, title, subtitle, rightLabel }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <View style={styles.brand}>
          <View style={styles.brandBall}><Ionicons name="football" size={15} color={C.bg} /></View>
          <Text style={styles.brandName}>MATCHDAY</Text>
          <Text style={styles.brandDot}> / </Text>
          <Text style={styles.eyebrow}>{eyebrow}</Text>
        </View>
        {rightLabel ? <Text style={styles.rightLabel}>{rightLabel}</Text> : null}
      </View>
      <Text style={styles.pageTitle}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function GradientCard({ children, style, colors = ['#223B2D', '#13251B'] }) {
  return <LinearGradient colors={colors} style={[styles.gradientCard, style]}>{children}</LinearGradient>;
}

export function SectionTitle({ children, right }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {right ? <Text style={styles.sectionRight}>{right}</Text> : null}
    </View>
  );
}

export function Field({ label, value, onChangeText, placeholder, multiline, keyboardType, maxLength, autoCapitalize }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#6D8176"
        multiline={multiline}
        keyboardType={keyboardType || 'default'}
        maxLength={maxLength}
        autoCapitalize={autoCapitalize || 'sentences'}
        style={[styles.input, multiline && styles.multiline]}
        selectionColor={C.green}
      />
    </View>
  );
}

export function Pill({ label, active, onPress, tone }) {
  const color = tone || C.green;
  return (
    <Pressable onPress={onPress} style={[styles.pill, active && { backgroundColor: color, borderColor: color }]}>
      <Text style={[styles.pillText, active && { color: C.bg }]}>{label}</Text>
    </Pressable>
  );
}

export function PrimaryButton({ label, onPress, icon, disabled, style }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [
      styles.primaryButton,
      disabled && styles.disabledButton,
      pressed && !disabled && styles.pressedButton,
      style,
    ]}>
      {icon ? <Ionicons name={icon} size={18} color={C.bg} style={{ marginRight: 8 }} /> : null}
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress, icon, style }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondaryButton, pressed && { opacity: 0.78 }, style]}>
      {icon ? <Ionicons name={icon} size={17} color={C.green} style={{ marginRight: 7 }} /> : null}
      <Text style={styles.secondaryText}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({ icon, onPress, tone = C.muted, accessibilityLabel }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel} style={styles.iconButton}>
      <Ionicons name={icon} size={19} color={tone} />
    </Pressable>
  );
}

export function EmptyState({ icon = 'football-outline', title, message }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}><Ionicons name={icon} size={25} color={C.green} /></View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
    </View>
  );
}

export function Tag({ label, color = C.green }) {
  return <View style={[styles.tag, { borderColor: color + '48', backgroundColor: color + '13' }]}>
    <Text style={[styles.tagText, { color }]}>{label}</Text>
  </View>;
}

export function Stars({ rating, size = 13 }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Ionicons key={star} name={star <= Number(rating) ? 'star' : 'star-outline'} size={size} color={star <= Number(rating) ? C.green : '#53675C'} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 22, paddingTop: 9, paddingBottom: 17 },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 19 },
  brand: { flexDirection: 'row', alignItems: 'center' },
  brandBall: { width: 25, height: 25, borderRadius: 9, backgroundColor: C.green, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  brandName: { color: C.text, fontSize: 12, fontWeight: '900', letterSpacing: 1.5 },
  brandDot: { color: C.muted, fontSize: 12, fontWeight: '700' },
  eyebrow: { color: C.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  rightLabel: { color: C.green, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  pageTitle: { color: C.text, fontSize: 29, lineHeight: 34, fontWeight: '900', letterSpacing: -0.7 },
  subtitle: { color: C.muted, fontSize: 13, lineHeight: 19, marginTop: 6, maxWidth: 330 },
  card: { backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: RADIUS.card, padding: 17 },
  gradientCard: { borderRadius: RADIUS.card, padding: 19, overflow: 'hidden', borderWidth: 1, borderColor: '#314A39' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 11, marginTop: 8 },
  sectionTitle: { color: C.text, fontSize: 14, fontWeight: '900', letterSpacing: 0.2 },
  sectionRight: { color: C.muted, fontSize: 10, fontWeight: '700' },
  fieldWrap: { marginBottom: 14 },
  fieldLabel: { color: C.muted, fontSize: 10, fontWeight: '900', letterSpacing: 1, marginBottom: 8, textTransform: 'uppercase' },
  input: { minHeight: 49, borderWidth: 1, borderColor: C.line, borderRadius: RADIUS.input, backgroundColor: '#0A1711', color: C.text, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  multiline: { minHeight: 84, textAlignVertical: 'top' },
  pill: { borderWidth: 1, borderColor: C.line, borderRadius: RADIUS.pill, paddingVertical: 10, paddingHorizontal: 15, backgroundColor: '#0B1812' },
  pillText: { color: C.muted, fontSize: 11, fontWeight: '800' },
  primaryButton: { minHeight: 50, paddingHorizontal: 18, borderRadius: 15, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: C.bg, fontSize: 13, fontWeight: '900', letterSpacing: 0.2 },
  disabledButton: { opacity: 0.48 },
  pressedButton: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  secondaryButton: { minHeight: 44, paddingHorizontal: 14, borderWidth: 1, borderColor: C.line, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0B1812' },
  secondaryText: { color: C.text, fontSize: 12, fontWeight: '800' },
  iconButton: { width: 38, height: 38, borderRadius: 13, backgroundColor: C.panelAlt, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: C.line },
  empty: { alignItems: 'center', paddingVertical: 27, paddingHorizontal: 24 },
  emptyIcon: { width: 54, height: 54, borderRadius: 20, backgroundColor: '#1A2A20', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  emptyTitle: { color: C.text, fontSize: 15, fontWeight: '900', textAlign: 'center' },
  emptyMessage: { color: C.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  tag: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.pill, borderWidth: 1 },
  tagText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.9, textTransform: 'uppercase' },
});

export function DateLabel({ value }) {
  const date = new Date(value + 'T12:00:00');
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}