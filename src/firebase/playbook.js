import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { firestoreDb } from './config';

const COLLECTION = 'football_playbook';

function requireDatabase() {
  if (!firestoreDb) {
    const error = new Error('Firebase is not configured yet. Add the project values in src/firebase/config.js.');
    error.code = 'matchday/firebase-not-configured';
    throw error;
  }
  return firestoreDb;
}

// This collection stores football advice, a different entity from SQLite sessions.
export function subscribeToTips(onItems, onError) {
  try {
    const db = requireDatabase();
    const tipsQuery = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
    return onSnapshot(
      tipsQuery,
      (snapshot) => {
        const tips = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        onItems(tips);
      },
      onError
    );
  } catch (error) {
    onError(error);
    return () => {};
  }
}

export function createTip(input) {
  const db = requireDatabase();
  return addDoc(collection(db, COLLECTION), {
    title: input.title.trim(),
    category: input.category,
    difficulty: input.difficulty,
    description: input.description.trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export function updateTip(id, input) {
  const db = requireDatabase();
  return updateDoc(doc(db, COLLECTION, id), {
    title: input.title.trim(),
    category: input.category,
    difficulty: input.difficulty,
    description: input.description.trim(),
    updatedAt: serverTimestamp(),
  });
}

export function deleteTip(id) {
  const db = requireDatabase();
  return deleteDoc(doc(db, COLLECTION, id));
}