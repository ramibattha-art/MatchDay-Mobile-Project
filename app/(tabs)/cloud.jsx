import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppPage, Card, EmptyState, Field, PageHeader, Pill, PrimaryButton, SectionTitle, Tag } from '../../src/components/ui';
import { createTip, deleteTip, subscribeToTips, updateTip } from '../../src/firebase/playbook';
import { isFirebaseConfigured } from '../../src/firebase/config';
import { validateTip } from '../../src/data/validation';
import { C } from '../../src/theme';

const blankForm = () => ({ title: '', category: 'Finishing', difficulty: 'Starter', description: '' });
const categories = ['Finishing', 'First touch', 'Fitness', 'Tactics'];
const difficulties = ['Starter', 'Intermediate', 'Advanced'];

function readableError(error) {
  if (error?.code === 'matchday/firebase-not-configured') return 'Connect your Firebase project in src/firebase/config.js to use the playbook.';
  if (error?.code === 'permission-denied') return 'Firestore blocked this request. Check your Firebase Firestore rules.';
  if (error?.code === 'unavailable') return 'Firestore is temporarily unavailable. Check the internet connection and try again.';
  return error?.message || 'Something went wrong while contacting Firestore.';
}

export default function CloudScreen() {
  const [tips, setTips] = useState([]);
  const [form, setForm] = useState(blankForm());
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const stop = subscribeToTips(
      (items) => { setTips(items); setLoading(false); setError(''); },
      (subscriptionError) => { setError(readableError(subscriptionError)); setLoading(false); }
    );
    return stop;
  }, []);

  function change(key, value) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setError('');
    setMessage('');
  }

  async function save() {
    const validationMessage = validateTip(form);
    if (validationMessage) {
      setError(validationMessage);
      setMessage('');
      return;
    }
    try {
      if (editingId) {
        await updateTip(editingId, form);
        setMessage('Playbook tip updated in Firestore.');
      } else {
        await createTip(form);
        setMessage('Playbook tip added to Firestore.');
      }
      setForm(blankForm());
      setEditingId(null);
      setError('');
    } catch (saveError) {
      setError(readableError(saveError));
      setMessage('');
    }
  }

  function startEditing(tip) {
    setEditingId(tip.id);
    setForm({
      title: tip.title || '',
      category: tip.category || 'Finishing',
      difficulty: tip.difficulty || 'Starter',
      description: tip.description || '',
    });
    setError('');
    setMessage('Editing this Firestore document by its document ID.');
  }

  function confirmDelete(tip) {
    Alert.alert('Delete this playbook tip?', 'The Firestore document will be deleted by its document ID.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTip(tip.id);
            if (editingId === tip.id) {
              setEditingId(null);
              setForm(blankForm());
            }
            setMessage('Tip deleted from Firestore.');
            setError('');
          } catch (deleteError) {
            setError(readableError(deleteError));
          }
        },
      },
    ]);
  }

  return (
    <AppPage>
      <PageHeader
        eyebrow="CLOUD COLLECTION · FIRESTORE"
        title="The playbook"
        subtitle="Build a small football advice library that lives in the cloud."
        rightLabel="CLOUD"
      />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.cloudBanner}>
          <View style={styles.cloudIcon}><Ionicons name="cloud-done-outline" size={20} color={C.blue} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>Separate collection, separate data</Text>
            <Text style={styles.bannerSub}>football_playbook stores advice documents. It never copies your SQLite sessions.</Text>
          </View>
        </View>

        {!isFirebaseConfigured ? (
          <Card style={styles.setupCard}>
            <Text style={styles.setupEyebrow}>ONE-TIME CONNECTION</Text>
            <Text style={styles.setupTitle}>Connect your Firebase project</Text>
            <Text style={styles.setupText}>Open src/firebase/config.js, paste the Web app config from Firebase Console, enable Cloud Firestore, then restart Expo.</Text>
          </Card>
        ) : null}

        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>{editingId ? 'Edit playbook tip' : 'Add a training tip'}</Text>
          <Text style={styles.formSub}>Fields: title · category · difficulty · advice</Text>
          <Field label="Tip title" value={form.title} onChangeText={(value) => change('title', value)} placeholder="e.g. First touch under pressure" maxLength={50} />
          <Text style={styles.label}>CATEGORY</Text>
          <View style={styles.pills}>
            {categories.map((category) => (
              <Pill key={category} label={category} active={form.category === category} onPress={() => change('category', category)} tone={C.blue} />
            ))}
          </View>
          <Text style={styles.label}>DIFFICULTY</Text>
          <View style={styles.pills}>
            {difficulties.map((difficulty) => (
              <Pill key={difficulty} label={difficulty} active={form.difficulty === difficulty} onPress={() => change('difficulty', difficulty)} tone={C.blue} />
            ))}
          </View>
          <Field label="Advice" value={form.description} onChangeText={(value) => change('description', value)} placeholder="Write one useful drill, cue, or reminder..." multiline maxLength={240} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {message ? <Text style={styles.success}>{message}</Text> : null}
          <PrimaryButton label={editingId ? 'UPDATE CLOUD TIP' : 'ADD TO PLAYBOOK'} icon={editingId ? 'checkmark' : 'cloud-upload-outline'} onPress={save} />
          {editingId ? <Text onPress={() => { setEditingId(null); setForm(blankForm()); }} style={styles.cancel}>CANCEL EDIT</Text> : null}
        </Card>

        <SectionTitle right={loading ? 'SYNCING…' : tips.length + ' DOCUMENTS'}>Shared playbook</SectionTitle>
        {error && isFirebaseConfigured ? <Text style={styles.errorBanner}>{error}</Text> : null}
        {!tips.length ? (
          <View style={styles.emptyCard}>
            <EmptyState
              icon="book-outline"
              title={isFirebaseConfigured ? (loading ? 'Connecting to Firestore' : 'Your playbook is empty') : 'Ready when Firebase is connected'}
              message={isFirebaseConfigured ? (loading ? 'The app is listening for cloud documents.' : 'Add your first tip above. It will appear here from the football_playbook collection.') : 'Connect Firebase to enable cloud create, read, update and delete.'}
            />
          </View>
        ) : tips.map((tip) => (
          <Card key={tip.id} style={styles.tipCard}>
            <View style={styles.tipTop}>
              <Tag label={tip.category || 'Training'} color={C.blue} />
              <Text style={styles.level}>{tip.difficulty}</Text>
            </View>
            <Text style={styles.tipTitle}>{tip.title}</Text>
            <Text style={styles.tipBody}>{tip.description}</Text>
            <View style={styles.tipBottom}>
              <Text style={styles.docId} numberOfLines={1}>DOC · {tip.id}</Text>
              <View style={styles.actions}>
                <Text onPress={() => startEditing(tip)} style={styles.edit}>EDIT</Text>
                <Text onPress={() => confirmDelete(tip)} style={styles.delete}>DELETE</Text>
              </View>
            </View>
          </Card>
        ))}
        <Text style={styles.footer}>CLOUD WRITE · UPDATE · DELETE · REAL-TIME READ</Text>
      </ScrollView>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 27 },
  cloudBanner: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: '#101F18', borderWidth: 1, borderColor: C.line, borderRadius: 19, padding: 14, marginBottom: 14 },
  cloudIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#83C5FF17', alignItems: 'center', justifyContent: 'center' },
  bannerTitle: { color: C.text, fontSize: 12, fontWeight: '900' },
  bannerSub: { color: C.muted, fontSize: 10, lineHeight: 15, marginTop: 3 },
  setupCard: { marginBottom: 14, borderColor: '#83C5FF49', backgroundColor: '#0F1C20' },
  setupEyebrow: { color: C.blue, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  setupTitle: { color: C.text, fontSize: 15, fontWeight: '900', marginTop: 8 },
  setupText: { color: C.muted, fontSize: 11, lineHeight: 17, marginTop: 5 },
  formCard: { padding: 16, marginBottom: 18 },
  formTitle: { color: C.text, fontSize: 16, fontWeight: '900' },
  formSub: { color: C.muted, fontSize: 10, marginTop: 4, marginBottom: 18 },
  label: { color: C.muted, fontSize: 10, fontWeight: '900', letterSpacing: 0.8, marginBottom: 8 },
  pills: { flexDirection: 'row', gap: 7, flexWrap: 'wrap', marginBottom: 15 },
  error: { color: C.red, fontSize: 12, lineHeight: 17, marginBottom: 10 },
  success: { color: C.green, fontSize: 12, marginBottom: 10 },
  cancel: { color: C.muted, textAlign: 'center', paddingTop: 14, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  errorBanner: { color: C.red, backgroundColor: '#2A1717', borderRadius: 12, padding: 12, fontSize: 11, lineHeight: 16, marginBottom: 12 },
  emptyCard: { backgroundColor: '#0B1812', borderColor: C.line, borderWidth: 1, borderRadius: 20 },
  tipCard: { marginBottom: 11, padding: 15, borderColor: '#293D4A' },
  tipTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  level: { color: C.blue, fontSize: 10, fontWeight: '800' },
  tipTitle: { color: C.text, fontSize: 16, fontWeight: '900', marginTop: 13 },
  tipBody: { color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 6 },
  tipBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopColor: C.line, borderTopWidth: 1, marginTop: 14, paddingTop: 11 },
  docId: { color: '#6C8276', fontSize: 8, flex: 1, marginRight: 8 },
  actions: { flexDirection: 'row', gap: 15 },
  edit: { color: C.green, fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  delete: { color: C.red, fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  footer: { color: '#64766B', textAlign: 'center', fontSize: 9, fontWeight: '900', letterSpacing: 0.8, marginTop: 22 },
});