import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { AppPage, EmptyState, PageHeader, PrimaryButton, SectionTitle } from '../../src/components/ui';
import SessionCard from '../../src/components/session-card';
import { readSessions } from '../../src/data/sessions';
import { C } from '../../src/theme';

export default function RecordsScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    let active = true;
    readSessions(db)
      .then((rows) => { if (active) { setSessions(rows); setError(''); } })
      .catch(() => { if (active) setError('Could not read the local database. Please reopen this tab.'); });
    return () => { active = false; };
  }, [db]));

  return (
    <AppPage>
      <PageHeader
        eyebrow="YOUR FOOTBALL SPACE"
        title="My records"
        subtitle="A personal log of the work you put in on and off the pitch."
        rightLabel="LOCAL · SQLITE"
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.sourceBanner}>
          <View style={styles.sourceIcon}><Text style={styles.sourceGlyph}>01</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sourceTitle}>Your season, saved on this phone</Text>
            <Text style={styles.sourceText}>Training and match entries stay in SQLite, even after you close the app.</Text>
          </View>
        </View>

        <SectionTitle right={sessions.length + (sessions.length === 1 ? ' ENTRY' : ' ENTRIES')}>Season log</SectionTitle>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {sessions.length ? (
          sessions.map((session) => <SessionCard key={session.id} session={session} />)
        ) : (
          <View style={styles.emptyWrap}>
            <EmptyState
              icon="football-outline"
              title="Your first session starts here"
              message="Add a training session or match. It will appear here and stay on your device."
            />
            <PrimaryButton label="LOG A SESSION" icon="add" onPress={() => router.push('/manage')} />
          </View>
        )}
        <Text style={styles.footer}>MADE FOR YOUR NEXT 90 MINUTES · 2026/27</Text>
      </ScrollView>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 25 },
  sourceBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.panel, borderRadius: 19, padding: 14, marginBottom: 20 },
  sourceIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#D5FA511A', alignItems: 'center', justifyContent: 'center' },
  sourceGlyph: { color: C.green, fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  sourceTitle: { color: C.text, fontSize: 12, fontWeight: '900' },
  sourceText: { color: C.muted, fontSize: 10, lineHeight: 15, marginTop: 3 },
  emptyWrap: { borderWidth: 1, borderStyle: 'dashed', borderColor: C.line, borderRadius: 22, backgroundColor: '#0B1812', padding: 10, paddingBottom: 17 },
  error: { color: C.red, fontSize: 12, marginBottom: 10 },
  footer: { color: '#64766B', textAlign: 'center', fontSize: 9, fontWeight: '800', letterSpacing: 1.1, marginTop: 24 },
});