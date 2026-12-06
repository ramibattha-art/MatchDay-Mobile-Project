import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { AppPage, Card, Field, PageHeader, Pill, PrimaryButton, SectionTitle } from '../../src/components/ui';
import SessionCard from '../../src/components/session-card';
import { createSession, editSession, readSessions, removeSession } from '../../src/data/sessions';
import { todayLocalISO, validateSession } from '../../src/data/validation';
import { C } from '../../src/theme';

const blankForm = () => ({
  title: '',
  session_date: todayLocalISO(),
  session_type: 'Training',
  rating: 4,
  notes: '',
});

export default function ManageScreen() {
  const db = useSQLiteContext();
  const [sessions, setSessions] = useState([]);
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    const rows = await readSessions(db);
    setSessions(rows);
  }, [db]);

  useFocusEffect(useCallback(() => {
    let active = true;
    readSessions(db).then((rows) => { if (active) setSessions(rows); }).catch(() => {
      if (active) setError('Could not load the SQLite session list.');
    });
    return () => { active = false; };
  }, [db]));

  function change(key, value) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setError('');
    setMessage('');
  }

  async function save() {
    const validationMessage = validateSession(form);
    if (validationMessage) {
      setError(validationMessage);
      setMessage('');
      return;
    }
    const clean = {
      title: form.title.trim(),
      session_date: form.session_date.trim(),
      session_type: form.session_type,
      rating: Number(form.rating),
      notes: form.notes.trim(),
    };
    try {
      if (editingId) {
        await editSession(db, editingId, clean);
        setMessage('Session updated in SQLite.');
      } else {
        await createSession(db, clean);
        setMessage('Session added to your local season log.');
      }
      setForm(blankForm());
      setEditingId(null);
      await refresh();
      setError('');
    } catch (saveError) {
      setError('The session could not be saved. Please try again.');
    }
  }

  function startEditing(session) {
    setEditingId(session.id);
    setForm({
      title: session.title,
      session_date: session.session_date,
      session_type: session.session_type,
      rating: Number(session.rating),
      notes: session.notes || '',
    });
    setError('');
    setMessage('Editing this saved SQLite record.');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(blankForm());
    setMessage('');
    setError('');
  }

  function confirmDelete(session) {
    Alert.alert(
      'Delete this session?',
      'This removes the SQLite record from this phone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeSession(db, session.id);
              if (editingId === session.id) cancelEdit();
              await refresh();
              setMessage('Session deleted from SQLite.');
              setError('');
            } catch {
              setError('Could not delete this session. Please try again.');
            }
          },
        },
      ]
    );
  }

  return (
    <AppPage>
      <PageHeader
        eyebrow="LOCAL DATABASE · SQLITE"
        title={editingId ? 'Edit session' : 'Manage records'}
        subtitle="Create, update and delete your own training and match records."
      />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Card style={styles.formCard}>
          <View style={styles.formTitleRow}>
            <View style={styles.formGlyph}><Text style={styles.formGlyphText}>{editingId ? '↗' : '+'}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.formTitle}>{editingId ? 'Update a session' : 'Add to your season'}</Text>
              <Text style={styles.formSub}>Saved only in the SQLite football_sessions table.</Text>
            </View>
          </View>

          <Field label="Session or opponent" value={form.title} onChangeText={(value) => change('title', value)} placeholder="e.g. Evening training" maxLength={48} />
          <Field label="Date · YYYY-MM-DD" value={form.session_date} onChangeText={(value) => change('session_date', value)} placeholder="2026-12-06" maxLength={10} />

          <Text style={styles.label}>ACTIVITY TYPE</Text>
          <View style={styles.pills}>
            {['Training', 'Match'].map((type) => (
              <Pill key={type} label={type} active={form.session_type === type} onPress={() => change('session_type', type)} tone={type === 'Match' ? C.orange : C.green} />
            ))}
          </View>

          <Text style={styles.label}>HOW DID IT FEEL? · {form.rating}/5</Text>
          <View style={styles.pills}>
            {[1, 2, 3, 4, 5].map((rating) => (
              <Pill key={rating} label={String(rating)} active={Number(form.rating) === rating} onPress={() => change('rating', rating)} />
            ))}
          </View>

          <Field label="Notes · optional" value={form.notes} onChangeText={(value) => change('notes', value)} placeholder="One thing you did well, or want to improve..." multiline maxLength={180} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {message ? <Text style={styles.success}>{message}</Text> : null}
          <PrimaryButton label={editingId ? 'SAVE CHANGES' : 'SAVE SESSION'} icon={editingId ? 'checkmark' : 'add'} onPress={save} />
          {editingId ? <Text onPress={cancelEdit} style={styles.cancel}>CANCEL EDIT</Text> : null}
        </Card>

        <SectionTitle right={sessions.length + ' ON DEVICE'}>Saved sessions</SectionTitle>
        {sessions.length ? sessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            onEdit={() => startEditing(session)}
            onDelete={() => confirmDelete(session)}
          />
        )) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nothing saved yet</Text>
            <Text style={styles.emptyText}>Use the form above to create your first local record.</Text>
          </View>
        )}
        <Text style={styles.footer}>SQLITE CREATE · READ · UPDATE · DELETE</Text>
      </ScrollView>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 28 },
  formCard: { padding: 16 },
  formTitleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 19, gap: 11 },
  formGlyph: { width: 43, height: 43, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  formGlyphText: { color: C.bg, fontSize: 25, fontWeight: '700', marginTop: -2 },
  formTitle: { color: C.text, fontSize: 16, fontWeight: '900' },
  formSub: { color: C.muted, fontSize: 10, lineHeight: 15, marginTop: 3 },
  label: { color: C.muted, fontSize: 10, fontWeight: '900', letterSpacing: 1, marginBottom: 9 },
  pills: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  error: { color: C.red, fontSize: 12, lineHeight: 17, marginBottom: 11 },
  success: { color: C.green, fontSize: 12, lineHeight: 17, marginBottom: 11 },
  cancel: { color: C.muted, textAlign: 'center', paddingTop: 15, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  emptyCard: { borderWidth: 1, borderStyle: 'dashed', borderColor: C.line, backgroundColor: '#0B1812', borderRadius: 18, padding: 20, alignItems: 'center' },
  emptyTitle: { color: C.text, fontWeight: '900', fontSize: 14 },
  emptyText: { color: C.muted, fontSize: 11, marginTop: 5 },
  footer: { color: '#64766B', textAlign: 'center', fontSize: 9, fontWeight: '900', letterSpacing: 1, marginTop: 22 },
});