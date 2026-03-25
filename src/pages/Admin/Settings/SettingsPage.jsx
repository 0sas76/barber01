import { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Save, Store, Phone, Clock, MapPin } from 'lucide-react';
import '../Dashboard/AdminDashboard.css';

export default function SettingsPage() {
  const { settings, updateSettings } = useApp();
  const [form, setForm] = useState({ ...settings });

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({ ...form, maxBookingsPerSlot: Number(form.maxBookingsPerSlot) });
  };

  return (
    <div className="admin-page animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Pengaturan</h1>
        <p className="page-subtitle">Konfigurasi informasi dan operasional toko</p>
      </div>

      <form onSubmit={handleSave} style={{ maxWidth: 640 }}>
        <div className="card" style={{ padding: 24, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <Store size={18} color="var(--accent-gold)" />
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Informasi Toko</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Nama Toko</label>
              <input name="shopName" value={form.shopName} onChange={handleChange} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label"><MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />Alamat</label>
              <textarea name="shopAddress" value={form.shopAddress} onChange={handleChange} className="form-input" rows={2} />
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label"><Phone size={12} style={{ display: 'inline', marginRight: 4 }} />Telepon</label>
                <input name="shopPhone" value={form.shopPhone} onChange={handleChange} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">WhatsApp</label>
                <input name="shopWhatsApp" value={form.shopWhatsApp} onChange={handleChange} className="form-input" />
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: 24, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <Clock size={18} color="var(--accent-gold)" />
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Operasional</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Jam Buka</label>
                <input name="openTime" type="time" value={form.openTime} onChange={handleChange} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Jam Tutup</label>
                <input name="closeTime" type="time" value={form.closeTime} onChange={handleChange} className="form-input" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Maks. Booking per Slot Waktu</label>
              <input name="maxBookingsPerSlot" type="number" value={form.maxBookingsPerSlot} onChange={handleChange} className="form-input" min={1} max={10} />
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Jumlah booking maksimal yang bisa diterima per slot waktu</p>
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary">
          <Save size={16} /> Simpan Semua Perubahan
        </button>
      </form>
    </div>
  );
}
