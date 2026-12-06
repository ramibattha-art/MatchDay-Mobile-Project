import { useCallback, useRef, useState } from 'react';
import { Alert, Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { AppPage, Card, GradientCard, PageHeader, PrimaryButton, SecondaryButton, SectionTitle } from '../../src/components/ui';
import { readSessionStats } from '../../src/data/sessions';
import { C } from '../../src/theme';

export default function DashboardScreen() {
  const db = useSQLiteContext();
  const [stats, setStats] = useState({ total: 0, averageRating: 0 });
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [photoUri, setPhotoUri] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const cameraRef = useRef(null);

  useFocusEffect(useCallback(() => {
    let active = true;
    readSessionStats(db).then((result) => { if (active) setStats(result); }).catch(() => {
      if (active) setStats({ total: 0, averageRating: 0 });
    });
    return () => { active = false; };
  }, [db]));

  async function openCamera() {
    setCameraError('');
    setPhotoUri(null);
    setCameraReady(false);
    try {
      const result = permission?.granted ? permission : await requestPermission();
      if (result?.granted) {
        setCameraOpen(true);
      } else {
        setCameraOpen(false);
        setCameraError(
          result?.canAskAgain === false
            ? 'Camera access is blocked. Allow it in your phone settings to use Quick Look.'
            : 'Camera access was denied. You can still use the rest of the app.'
        );
      }
    } catch {
      setCameraOpen(false);
      setCameraError('The camera could not open on this device. Your saved football records are not affected.');
    }
  }

  async function takePhoto() {
    if (!cameraReady || !cameraRef.current) {
      setCameraError('Wait for the camera preview to be ready, then try again.');
      return;
    }
    try {
      const picture = await cameraRef.current.takePictureAsync({ quality: 0.72, exif: false });
      if (picture?.uri) {
        setPhotoUri(picture.uri);
        setCameraOpen(false);
        setCameraError('');
      }
    } catch {
      setCameraError('Could not take the photo. Please try once more.');
    }
  }

  function closePreview() {
    setPhotoUri(null);
    setCameraOpen(false);
    setCameraReady(false);
    setCameraError('');
  }

  const totalLabel = String(stats.total).padStart(2, '0');
  const averageLabel = stats.total ? stats.averageRating.toFixed(1) : '—';

  return (
    <AppPage>
      <PageHeader
        eyebrow="SEASON 2026 / 27"
        title="Your dashboard"
        subtitle="Small steps on the pitch add up. Here is your season so far."
        rightLabel="RAMI"
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <GradientCard style={styles.hero} colors={['#D5FA51', '#A7D638']}>
          <View style={styles.heroTop}>
            <Text style={styles.heroKicker}>YOUR SEASON AT A GLANCE</Text>
            <View style={styles.heroIcon}><Ionicons name="football" size={17} color={C.bg} /></View>
          </View>
          <Text style={styles.heroTitle}>Keep showing up.</Text>
          <Text style={styles.heroSubtitle}>The best match starts with a good week of work.</Text>
          <View style={styles.nameLine}>
            <Text style={styles.name}>RAMI AL-BAT’HA</Text>
            <Text style={styles.studentId}>ID · 22410749</Text>
          </View>
        </GradientCard>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>SESSIONS LOGGED</Text>
            <View style={styles.statNumberLine}>
              <Text style={styles.statNumber}>{totalLabel}</Text>
              <Text style={styles.statUnit}>TOTAL</Text>
            </View>
            <Text style={styles.statCaption}>Training + match entries</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>AVERAGE RATING</Text>
            <View style={styles.statNumberLine}>
              <Text style={styles.statNumber}>{averageLabel}</Text>
              <Text style={styles.statUnit}>/ 5</Text>
            </View>
            <Text style={styles.statCaption}>Across your saved sessions</Text>
          </Card>
        </View>

        <SectionTitle right="INDEPENDENT DEVICE TOOL">Quick Look</SectionTitle>
        <Card style={styles.cameraCard}>
          <View style={styles.cameraHead}>
            <View style={styles.cameraIcon}><Ionicons name="camera-outline" size={21} color={C.green} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cameraTitle}>Pitch-side camera</Text>
              <Text style={styles.cameraDesc}>Quickly photograph your boots, gear, or a training setup for a temporary look.</Text>
            </View>
          </View>
          {!cameraOpen && !photoUri ? (
            <PrimaryButton label="OPEN CAMERA" icon="camera-outline" onPress={openCamera} disabled={!permission} />
          ) : null}
          {cameraError ? <Text style={styles.cameraError}>{cameraError}</Text> : null}
          {cameraError && permission?.canAskAgain === false && !cameraOpen ? (
            <SecondaryButton label="OPEN PHONE SETTINGS" icon="settings-outline" onPress={() => Linking.openSettings().catch(() => Alert.alert('Settings unavailable', 'Open the phone settings and allow camera access for MatchDay.'))} style={{ marginTop: 10 }} />
          ) : null}
          {cameraOpen ? (
            <View style={styles.previewFrame}>
              <CameraView
                ref={cameraRef}
                style={styles.camera}
                facing="back"
                mode="picture"
                onCameraReady={() => setCameraReady(true)}
              />
              <View style={styles.cameraControls}>
                <SecondaryButton label="CLOSE" onPress={closePreview} style={styles.controlButton} />
                <PrimaryButton label={cameraReady ? 'TAKE PHOTO' : 'OPENING…'} icon="radio-button-on" onPress={takePhoto} disabled={!cameraReady} style={styles.controlButton} />
              </View>
            </View>
          ) : null}
          {photoUri ? (
            <View style={styles.previewFrame}>
              <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" />
              <View style={styles.photoControls}>
                <SecondaryButton label="DISCARD" icon="close" onPress={closePreview} style={{ flex: 1 }} />
                <PrimaryButton label="TAKE ANOTHER" icon="refresh" onPress={openCamera} style={{ flex: 1 }} />
              </View>
            </View>
          ) : null}
          <View style={styles.privacyLine}>
            <Ionicons name="shield-checkmark-outline" size={13} color={C.muted} />
            <Text style={styles.privacyText}>This temporary preview is not attached to a record or uploaded to Firestore.</Text>
          </View>
        </Card>

        <View style={styles.independentNote}>
          <Ionicons name="git-branch-outline" size={16} color={C.blue} />
          <Text style={styles.independentText}>The camera runs on its own. It does not read or change SQLite sessions or Firestore tips.</Text>
        </View>
        <Text style={styles.footer}>YOUR DATA · YOUR DEVICE · YOUR GAME</Text>
      </ScrollView>
    </AppPage>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 28 },
  hero: { padding: 18, minHeight: 173, marginBottom: 13, borderColor: '#D5FA51' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroKicker: { color: '#263416', fontSize: 9, fontWeight: '900', letterSpacing: 1.2 },
  heroIcon: { width: 35, height: 35, borderRadius: 13, backgroundColor: '#FFFFFF70', alignItems: 'center', justifyContent: 'center' },
  heroTitle: { color: '#10190B', fontSize: 25, lineHeight: 29, fontWeight: '900', marginTop: 10, letterSpacing: -0.6 },
  heroSubtitle: { color: '#31441C', fontSize: 11, lineHeight: 16, marginTop: 2 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 16 },
  name: { color: '#192511', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  studentId: { color: '#31441C', fontSize: 9, fontWeight: '800' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  statCard: { flex: 1, padding: 14, minHeight: 118, justifyContent: 'space-between' },
  statLabel: { color: C.muted, fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  statNumberLine: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 4 },
  statNumber: { color: C.text, fontSize: 29, fontWeight: '900', letterSpacing: -0.8 },
  statUnit: { color: C.green, fontSize: 9, fontWeight: '900' },
  statCaption: { color: C.muted, fontSize: 9, marginTop: 5 },
  cameraCard: { padding: 15 },
  cameraHead: { flexDirection: 'row', gap: 11, alignItems: 'center', marginBottom: 14 },
  cameraIcon: { width: 43, height: 43, borderRadius: 15, backgroundColor: '#D5FA5115', alignItems: 'center', justifyContent: 'center' },
  cameraTitle: { color: C.text, fontSize: 14, fontWeight: '900' },
  cameraDesc: { color: C.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  cameraError: { color: C.orange, fontSize: 11, lineHeight: 16, marginTop: 10 },
  previewFrame: { marginTop: 13, overflow: 'hidden', borderRadius: 18, borderWidth: 1, borderColor: C.line, backgroundColor: '#040906' },
  camera: { width: '100%', height: 285 },
  cameraControls: { flexDirection: 'row', gap: 9, padding: 10 },
  controlButton: { flex: 1 },
  photo: { width: '100%', height: 285, backgroundColor: C.panelAlt },
  photoControls: { flexDirection: 'row', gap: 9, padding: 10 },
  privacyLine: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, marginTop: 13 },
  privacyText: { flex: 1, color: C.muted, fontSize: 9, lineHeight: 14 },
  independentNote: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', paddingHorizontal: 4, marginTop: 13 },
  independentText: { color: C.muted, fontSize: 10, lineHeight: 15, flex: 1 },
  footer: { color: '#64766B', textAlign: 'center', fontSize: 9, fontWeight: '900', letterSpacing: 1.2, marginTop: 22 },
});