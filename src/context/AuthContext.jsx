// src/context/AuthContext.jsx
// Replaces mock data with real Firebase Authentication + Firestore

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  registerWithEmail,
  loginWithEmail,
  logout as firebaseLogout,
  subscribeToAuthState,
} from '../lib/firebase/auth';
import { updateUserDoc, addLoyaltyPoints, subscribeToUser } from '../lib/firebase/db';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true on initial load

  // Subscribe to Firebase auth state on mount
  useEffect(() => {
    const unsubscribe = subscribeToAuthState((userProfile) => {
      setUser(userProfile);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Keep user data freshly synced via Firestore real-time listener
  useEffect(() => {
    if (!user?.id) return;
    const unsubscribe = subscribeToUser(user.id, (updatedProfile) => {
      setUser(updatedProfile);
    });
    return () => unsubscribe();
  }, [user?.id]);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const userProfile = await loginWithEmail(email, password);
      setUser(userProfile);
      toast.success(`Selamat datang, ${userProfile.name}!`);
      return userProfile;
    } catch (err) {
      const msg =
        err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password'
          ? 'Email atau password salah!'
          : err.code === 'auth/user-not-found'
          ? 'Akun tidak ditemukan!'
          : 'Terjadi kesalahan. Coba lagi.';
      toast.error(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name, email, password, phone = '') => {
    setLoading(true);
    try {
      const userData = await registerWithEmail(email, password, name, phone);
      setUser(userData);
      toast.success('Registrasi berhasil! Selamat datang!');
      return userData;
    } catch (err) {
      const msg =
        err.code === 'auth/email-already-in-use'
          ? 'Email sudah terdaftar!'
          : err.code === 'auth/weak-password'
          ? 'Password terlalu lemah (minimal 6 karakter)!'
          : 'Registrasi gagal. Coba lagi.';
      toast.error(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await firebaseLogout();
    setUser(null);
    toast('Sampai jumpa!', { icon: '👋' });
  }, []);

  const updateUser = useCallback(async (uid, updatedData) => {
    try {
      await updateUserDoc(uid, updatedData);
      // The real-time Firestore listener above will auto-update local state
    } catch {
      toast.error('Gagal memperbarui profil.');
    }
  }, []);

  const addPoints = useCallback(async (uid, points) => {
    try {
      await addLoyaltyPoints(uid, points);
      // Real-time listener updates local state automatically
    } catch {
      toast.error('Gagal menambah poin loyalty.');
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, addPoints }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
