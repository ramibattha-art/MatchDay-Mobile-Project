import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, DateLabel, IconButton, Stars, Tag } from './ui';
import { C } from '../theme';

export default function SessionCard({ session, onEdit, onDelete }) {
  return (
    <Card style={styles.card}>
      <View style={styles.topLine}>
        <Tag label={session.session_type} color={session.session_type === 'Match' ? C.orange : C.green} />
        <Text style={styles.date}><DateLabel value={session.session_date} /></Text>
      </View>
      <Text style={styles.title}>{session.title}</Text>
      <View style={styles.bottomLine}>
        <View style={styles.rating}>
          <Stars rating={session.rating} />
          <Text style={styles.ratingText}>{session.rating}/5</Text>
        </View>
        {(onEdit || onDelete) ? (
          <View style={styles.actions}>
            {onEdit ? <IconButton icon="create-outline" onPress={onEdit} accessibilityLabel="Edit session" /> : null}
            {onDelete ? <IconButton icon="trash-outline" onPress={onDelete} tone={C.red} accessibilityLabel="Delete session" /> : null}
          </View>
        ) : null}
      </View>
      {session.notes ? (
        <View style={styles.notesLine}>
          <Ionicons name="chatbubble-ellipses-outline" size={14} color={C.muted} />
          <Text style={styles.notes}>{session.notes}</Text>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 11, padding: 15 },
  topLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  date: { color: C.muted, fontSize: 10, fontWeight: '700' },
  title: { color: C.text, fontSize: 17, fontWeight: '900', marginTop: 12, marginBottom: 10 },
  bottomLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ratingText: { color: C.muted, fontSize: 10, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: 8 },
  notesLine: { borderTopColor: C.line, borderTopWidth: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 13, paddingTop: 11 },
  notes: { color: C.muted, fontSize: 12, lineHeight: 18, flex: 1 },
});