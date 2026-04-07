// src/services/authService.js
import {
  signInWithEmailAndPassword, signOut,
  createUserWithEmailAndPassword, updateProfile,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

// ─────────────────────────────────────────────────────────────────────────────
// USER PORTAL LOGIN  (student OR lecturer — Firebase only, no demo fallback)
// If input contains '@' it is treated as an email directly.
// Otherwise it is treated as a Student ID and mapped to
// <id>@student.uptm.edu.my
// ─────────────────────────────────────────────────────────────────────────────
export const firebaseUserPortalLogin = async (idOrEmail, password) => {
  try {
    const email = idOrEmail.includes('@')
      ? idOrEmail.trim()
      : `${idOrEmail.trim().toLowerCase()}@student.uptm.edu.my`;

    const cred = await signInWithEmailAndPassword(auth, email, password);
    const snap = await getDoc(doc(db, 'users', cred.user.uid));
    const data = snap.exists() ? snap.data() : {};
    return {
      success: true,
      user: { uid: cred.user.uid, email: cred.user.email, ...data },
    };
  } catch (e) {
    return { success: false, error: friendlyError(e.code) };
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN LOGIN  (Firebase only — verifies role === 'admin' in Firestore)
// ─────────────────────────────────────────────────────────────────────────────
export const firebaseAdminLogin = async (email, password) => {
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const snap = await getDoc(doc(db, 'users', cred.user.uid));
    const data = snap.exists() ? snap.data() : {};
    if (data?.role !== 'admin') {
      await signOut(auth);
      return { success: false, error: 'This account does not have admin access.' };
    }
    return { success: true, user: { uid: cred.user.uid, email: cred.user.email, ...data } };
  } catch (e) {
    return { success: false, error: friendlyError(e.code) };
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// FORGOT PASSWORD  — sends a reset link via Firebase Auth
// ─────────────────────────────────────────────────────────────────────────────
export const sendResetEmail = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return { success: true };
  } catch (e) {
    return { success: false, error: friendlyResetError(e.code) };
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// REGISTER STUDENT  (Admin action — creates Firebase Auth + Firestore doc)
// ─────────────────────────────────────────────────────────────────────────────
export const registerStudent = async ({ studentId, name, program, year, password, role = 'student' }) => {
  try {
    const email = role === 'lecturer'
      ? `${studentId.trim().toLowerCase()}@uptm.edu.my`
      : `${studentId.trim().toLowerCase()}@student.uptm.edu.my`;

    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await setDoc(doc(db, 'users', cred.user.uid), {
      studentId, name, email, program, year, role,
      createdAt: serverTimestamp(),
    });
    return { success: true };
  } catch (e) {
    return { success: false, error: friendlyError(e.code) };
  }
};

export const doLogout = async () => {
  try { await signOut(auth); } catch {}
};

// ─────────────────────────────────────────────────────────────────────────────
// Error helpers
// ─────────────────────────────────────────────────────────────────────────────
const friendlyError = (code) => ({
  'auth/user-not-found':       'No account found with this ID or email.',
  'auth/wrong-password':       'Incorrect password. Please try again.',
  'auth/invalid-credential':   'Invalid credentials. Please check your ID/email and password.',
  'auth/invalid-email':        'The email address is not valid.',
  'auth/too-many-requests':    'Too many failed attempts. Please try again later.',
  'auth/email-already-in-use': 'This ID is already registered.',
  'auth/network-request-failed': 'Network error. Please check your connection.',
}[code] || 'Login failed. Please try again.');

const friendlyResetError = (code) => ({
  'auth/user-not-found':         'No account found with this email address.',
  'auth/invalid-email':          'Please enter a valid email address.',
  'auth/too-many-requests':      'Too many requests. Please wait a few minutes and try again.',
  'auth/network-request-failed': 'Network error. Please check your connection.',
}[code] || 'Failed to send reset email. Please try again.');
