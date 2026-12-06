// Firebase's web config is designed to be included in client apps.
// These values identify your Firebase project; Firestore rules control access.
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyC66jdWkv4a3D5HwGPABAOwTy3ISwjKhxs',
  authDomain: 'matchday-rami-22410749.firebaseapp.com',
  projectId: 'matchday-rami-22410749',
  storageBucket: 'matchday-rami-22410749.firebasestorage.app',
  messagingSenderId: '382697921808',
  appId: '1:382697921808:web:6c1ab38349991942961995',
};

export const isFirebaseConfigured =
  firebaseConfig.apiKey !== 'PASTE_API_KEY_HERE' &&
  firebaseConfig.projectId !== 'PASTE_PROJECT_ID_HERE' &&
  firebaseConfig.appId !== 'PASTE_APP_ID_HERE';

const firebaseApp = isFirebaseConfigured
  ? (getApps().length ? getApp() : initializeApp(firebaseConfig))
  : null;

export const firestoreDb = firebaseApp ? getFirestore(firebaseApp) : null;