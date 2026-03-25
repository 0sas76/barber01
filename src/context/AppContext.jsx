// src/context/AppContext.jsx
// Replaces mock data with real Firebase Firestore (real-time listeners)

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import {
  // Barbers
  addBarber as fbAddBarber,
  updateBarber as fbUpdateBarber,
  deleteBarber as fbDeleteBarber,
  subscribeToBarbers,
  // Services
  addService as fbAddService,
  updateService as fbUpdateService,
  deleteService as fbDeleteService,
  subscribeToServices,
  // Hairstyles
  addHairstyle as fbAddHairstyle,
  deleteHairstyle as fbDeleteHairstyle,
  likeHairstyle,
  subscribeToHairstyles,
  // Appointments
  createAppointment as fbCreateAppointment,
  completeAppointment as fbCompleteAppointment,
  cancelAppointment as fbCancelAppointment,
  subscribeToAllAppointments,
  subscribeToCustomerAppointments,
  // Settings
  updateSettings as fbUpdateSettings,
  subscribeToSettings,
} from '../lib/firebase/db';
import { addLoyaltyPoints } from '../lib/firebase/db';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { user } = useAuth();
  const [barbers, setBarbers] = useState([]);
  const [services, setServices] = useState([]);
  const [hairstyles, setHairstyles] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [settings, setSettings] = useState({
    loyaltyEnabled: true,
    pointsPerThousand: 1,
    openTime: '08:00',
    closeTime: '20:00',
    shopName: 'BarberPro',
  });

  // --- Real-time Firestore Listeners ---
  useEffect(() => {
    // Strict guard: user must be fully loaded with a valid ID before subscribing
    if (!user?.id) return;

    const unsubBarbers = subscribeToBarbers(setBarbers);
    const unsubServices = subscribeToServices(setServices);
    const unsubHairstyles = subscribeToHairstyles(setHairstyles);
    const unsubSettings = subscribeToSettings(setSettings);

    // Admins see all bookings, customers only see their own bookings
    const unsubAppointments = user.role === 'admin'
      ? subscribeToAllAppointments(setAppointments)
      : subscribeToCustomerAppointments(user.id, setAppointments);

    return () => {
      unsubBarbers();
      unsubServices();
      unsubHairstyles();
      unsubAppointments();
      unsubSettings();
    };
  // Only re-subscribe when the user's ID or role changes — not on every profile update
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role]);

  // --- Barber CRUD ---
  const addBarber = useCallback(async (barber) => {
    try {
      await fbAddBarber(barber);
      toast.success('Barber berhasil ditambahkan!');
    } catch {
      toast.error('Gagal menambahkan barber.');
    }
  }, []);

  const updateBarber = useCallback(async (id, data) => {
    try {
      await fbUpdateBarber(id, data);
      toast.success('Data barber diperbarui!');
    } catch {
      toast.error('Gagal memperbarui barber.');
    }
  }, []);

  const deleteBarber = useCallback(async (id) => {
    try {
      await fbDeleteBarber(id);
      toast.success('Barber dihapus!');
    } catch {
      toast.error('Gagal menghapus barber.');
    }
  }, []);

  // --- Service CRUD ---
  const addService = useCallback(async (service) => {
    try {
      await fbAddService(service);
      toast.success('Layanan berhasil ditambahkan!');
    } catch {
      toast.error('Gagal menambahkan layanan.');
    }
  }, []);

  const updateService = useCallback(async (id, data) => {
    try {
      await fbUpdateService(id, data);
      toast.success('Layanan diperbarui!');
    } catch {
      toast.error('Gagal memperbarui layanan.');
    }
  }, []);

  const deleteService = useCallback(async (id) => {
    try {
      await fbDeleteService(id);
      toast.success('Layanan dihapus!');
    } catch {
      toast.error('Gagal menghapus layanan.');
    }
  }, []);

  // --- Hairstyle Catalog ---
  const addHairstyle = useCallback(async (style) => {
    try {
      await fbAddHairstyle(style);
      toast.success('Foto gaya rambut ditambahkan!');
    } catch {
      toast.error('Gagal menambahkan foto.');
    }
  }, []);

  const deleteHairstyle = useCallback(async (id) => {
    try {
      await fbDeleteHairstyle(id);
      toast.success('Foto dihapus!');
    } catch {
      toast.error('Gagal menghapus foto.');
    }
  }, []);

  const toggleLike = useCallback(async (id) => {
    try {
      await likeHairstyle(id);
    } catch {
      // silent — non-critical action
    }
  }, []);

  // --- Appointments ---
  const createAppointment = useCallback(async (apptData) => {
    try {
      const id = await fbCreateAppointment(apptData);
      toast.success('Booking berhasil! Sampai jumpa di BarberPro!');
      return id;
    } catch {
      toast.error('Gagal membuat booking.');
      return null;
    }
  }, []);

  const completeAppointment = useCallback(async (id, appointment) => {
    try {
      let pts = 0;
      if (settings.loyaltyEnabled && appointment?.servicePrice) {
        pts = Math.floor(appointment.servicePrice / 1000) * (settings.pointsPerThousand || 1);
        await addLoyaltyPoints(appointment.customerId, pts);
      }
      await fbCompleteAppointment(id, pts);
      if (settings.loyaltyEnabled) {
        toast.success('Transaksi selesai! Poin loyalty berhasil ditambahkan.');
      } else {
        toast.success('Transaksi selesai!');
      }
    } catch {
      toast.error('Gagal menyelesaikan transaksi.');
    }
  }, [settings]);

  const cancelAppointment = useCallback(async (id) => {
    try {
      await fbCancelAppointment(id);
      toast('Booking dibatalkan.', { icon: '✖️' });
    } catch {
      toast.error('Gagal membatalkan booking.');
    }
  }, []);

  // --- Settings ---
  const updateSettings = useCallback(async (data) => {
    try {
      await fbUpdateSettings(data);
      toast.success('Pengaturan disimpan!');
    } catch {
      toast.error('Gagal menyimpan pengaturan.');
    }
  }, []);

  const value = {
    barbers, services, hairstyles, appointments, settings,
    addBarber, updateBarber, deleteBarber,
    addService, updateService, deleteService,
    addHairstyle, deleteHairstyle, toggleLike,
    createAppointment, completeAppointment, cancelAppointment,
    updateSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
