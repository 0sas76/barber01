// src/lib/firebase/auth.js
// Firebase Authentication helper functions

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { auth } from './config';
import { createUserDoc, getUserDoc } from './db';

/**
 * Register a new user.
 * Creates a Firebase Auth account and a Firestore user document.
 */
export async function registerWithEmail(email, password, name, phone = '') {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });

  const userData = {
    name,
    email,
    phone,
    role: 'customer',
    photo: null,
    loyaltyPoints: 0,
    totalVisits: 0,
    notificationsEnabled: false,
    joinDate: new Date().toISOString().split('T')[0],
  };

  await createUserDoc(credential.user.uid, userData);
  return { id: credential.user.uid, ...userData };
}

/**
 * Login with email & password.
 * Returns the Firebase Auth user + the Firestore user profile.
 */
export async function loginWithEmail(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const userDoc = await getUserDoc(credential.user.uid);
  return userDoc;
}

/**
 * Logout the current user.
 */
export async function logout() {
  await signOut(auth);
}

/**
 * Subscribe to auth state changes.
 * Callback receives the full Firestore user profile, or null if logged out.
 * Returns the unsubscribe function.
 */
export function subscribeToAuthState(callback) {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      try {
        const userDoc = await getUserDoc(firebaseUser.uid);
        callback(userDoc);
      } catch {
        callback(null);
      }
    } else {
      callback(null);
    }
  });
}
