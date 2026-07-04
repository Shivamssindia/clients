import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  deleteDoc,
  orderBy,
  serverTimestamp,
  arrayUnion,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Avoid re-initializing during Next.js hot reload
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

/**
 * Ensures a "clients" document exists for the signed-in user.
 * Called right after any successful sign-in (popup or One Tap).
 * The profile page later lets the client fill company name, mobile number, etc.
 */
export const ensureClientProfile = async (user) => {
  if (!user) return;
  const ref = doc(db, 'clients', user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      name: user.displayName || '',
      email: user.email || '',
      photoURL: user.photoURL || '',
      companyName: '',
      mobileNumber: '',
      companyAddress: '',
      gstNumber: '',
      website: '',
      profileCompleted: false,
      createdAt: new Date().toISOString(),
    });
  }
};

/**
 * Signs a user in using a Google Identity Services ID token,
 * as produced by the Google One Tap prompt (see GoogleOneTap component
 * used on the landing page). Falls back to the classic popup flow.
 */
export const signInWithGoogleIdToken = async (idToken) => {
  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);
  await ensureClientProfile(result.user);
  return result;
};

export const signInWithGooglePopup = async () => {
  const result = await signInWithPopup(auth, googleProvider);
  await ensureClientProfile(result.user);
  return result;
};

export {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signInWithCredential,
  signOut,
  onAuthStateChanged,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  deleteDoc,
  orderBy,
  serverTimestamp,
  arrayUnion,
};
