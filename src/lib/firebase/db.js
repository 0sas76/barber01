// src/lib/firebase/db.js
// Firestore database helper functions for all collections:
// users, barbers, services, hairstyles, appointments, settings

import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  increment,
} from 'firebase/firestore';
import { db } from './config';

// ============================================================
// USERS
// ============================================================

/**
 * Create a new user document in Firestore (called on registration).
 */
export async function createUserDoc(uid, data) {
  await setDoc(doc(db, 'users', uid), {
    ...data,
    createdAt: serverTimestamp(),
  });
}

/**
 * Get a single user document by UID.
 * Returns the data with 'id' set to the uid.
 */
export async function getUserDoc(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) throw new Error('User not found');
  return { id: snap.id, ...snap.data() };
}

/**
 * Update fields on a user document.
 */
export async function updateUserDoc(uid, data) {
  await updateDoc(doc(db, 'users', uid), data);
}

/**
 * Add loyalty points and increment totalVisits for a user.
 */
export async function addLoyaltyPoints(uid, points) {
  await updateDoc(doc(db, 'users', uid), {
    loyaltyPoints: increment(points),
    totalVisits: increment(1),
  });
}

/**
 * Subscribe to real-time updates on a user document.
 * Returns an unsubscribe function.
 */
export function subscribeToUser(uid, callback) {
  return onSnapshot(doc(db, 'users', uid), (snap) => {
    if (snap.exists()) callback({ id: snap.id, ...snap.data() });
    else callback(null);
  });
}

/**
 * Get all users (admin usage).
 */
export async function getAllUsers() {
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ============================================================
// BARBERS
// ============================================================

/**
 * Get all barbers.
 */
export async function getBarbers() {
  const q = query(collection(db, 'barbers'), orderBy('name'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Get only active barbers (for customer booking flow).
 */
export async function getActiveBarbers() {
  const q = query(collection(db, 'barbers'), where('isActive', '==', true), orderBy('name'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Add a new barber document.
 */
export async function addBarber(data) {
  const ref = await addDoc(collection(db, 'barbers'), {
    ...data,
    totalCuts: 0,
    rating: 5.0,
    reviews: 0,
    isActive: true,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

/**
 * Update a barber document.
 */
export async function updateBarber(id, data) {
  await updateDoc(doc(db, 'barbers', id), data);
}

/**
 * Delete a barber document.
 */
export async function deleteBarber(id) {
  await deleteDoc(doc(db, 'barbers', id));
}

/**
 * Subscribe to real-time barbers list.
 */
export function subscribeToBarbers(callback) {
  const q = query(collection(db, 'barbers'), orderBy('name'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

// ============================================================
// SERVICES
// ============================================================

/**
 * Get all services.
 */
export async function getServices() {
  const q = query(collection(db, 'services'), orderBy('name'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Add a new service.
 */
export async function addService(data) {
  const ref = await addDoc(collection(db, 'services'), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

/**
 * Update a service document.
 */
export async function updateService(id, data) {
  await updateDoc(doc(db, 'services', id), data);
}

/**
 * Delete a service document.
 */
export async function deleteService(id) {
  await deleteDoc(doc(db, 'services', id));
}

/**
 * Subscribe to real-time services list.
 */
export function subscribeToServices(callback) {
  const q = query(collection(db, 'services'), orderBy('name'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

// ============================================================
// HAIRSTYLES (Lookbook / Catalog)
// ============================================================

/**
 * Get all hairstyle catalog entries.
 */
export async function getHairstyles() {
  const q = query(collection(db, 'hairstyles'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Add a hairstyle photo entry.
 */
export async function addHairstyle(data) {
  const ref = await addDoc(collection(db, 'hairstyles'), {
    ...data,
    likes: 0,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

/**
 * Delete a hairstyle entry.
 */
export async function deleteHairstyle(id) {
  await deleteDoc(doc(db, 'hairstyles', id));
}

/**
 * Increment the like count of a hairstyle.
 */
export async function likeHairstyle(id) {
  await updateDoc(doc(db, 'hairstyles', id), {
    likes: increment(1),
  });
}

/**
 * Subscribe to real-time hairstyles list.
 */
export function subscribeToHairstyles(callback) {
  const q = query(collection(db, 'hairstyles'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

// ============================================================
// APPOINTMENTS
// ============================================================

/**
 * Create a new appointment (booking).
 */
export async function createAppointment(data) {
  const ref = await addDoc(collection(db, 'appointments'), {
    ...data,
    status: 'pending',
    loyaltyPoints: 0,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

/**
 * Get all appointments (admin view).
 */
export async function getAllAppointments() {
  const q = query(collection(db, 'appointments'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Get appointments for a specific customer.
 */
export async function getAppointmentsByCustomer(customerId) {
  const q = query(
    collection(db, 'appointments'),
    where('customerId', '==', customerId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Mark an appointment as done and record loyalty points earned.
 */
export async function completeAppointment(id, loyaltyPoints = 0) {
  await updateDoc(doc(db, 'appointments', id), {
    status: 'done',
    loyaltyPoints,
    completedAt: serverTimestamp(),
  });
}

/**
 * Cancel an appointment.
 */
export async function cancelAppointment(id) {
  await updateDoc(doc(db, 'appointments', id), {
    status: 'cancelled',
  });
}

/**
 * Subscribe to real-time appointments list (admin).
 */
export function subscribeToAllAppointments(callback) {
  const q = query(collection(db, 'appointments'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

/**
 * Subscribe to appointments for a specific customer.
 */
export function subscribeToCustomerAppointments(customerId, callback) {
  const q = query(
    collection(db, 'appointments'),
    where('customerId', '==', customerId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

// ============================================================
// SETTINGS (Global app configuration)
// ============================================================

const SETTINGS_DOC_ID = 'global';

/**
 * Get global app settings.
 */
export async function getSettings() {
  const snap = await getDoc(doc(db, 'settings', SETTINGS_DOC_ID));
  if (!snap.exists()) {
    // Return sensible defaults if not yet configured
    return {
      loyaltyEnabled: true,
      pointsPerThousand: 1,
      openTime: '08:00',
      closeTime: '20:00',
      shopName: 'BarberPro',
    };
  }
  return snap.data();
}

/**
 * Update global app settings (admin only).
 */
export async function updateSettings(data) {
  await setDoc(doc(db, 'settings', SETTINGS_DOC_ID), data, { merge: true });
}

/**
 * Subscribe to real-time settings changes.
 */
export function subscribeToSettings(callback) {
  return onSnapshot(doc(db, 'settings', SETTINGS_DOC_ID), (snap) => {
    if (snap.exists()) callback(snap.data());
  });
}
