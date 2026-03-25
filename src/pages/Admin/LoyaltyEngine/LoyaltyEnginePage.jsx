import { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Star, Gift, Award, Save, Info } from 'lucide-react';
import { formatCurrency } from '../../../data/mockData';
import '../Dashboard/AdminDashboard.css';

export default function LoyaltyEnginePage() {
  const { settings, updateSettings } = useApp();
  const [form, setForm] = useState({ ...settings });

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({
      ...form,
      pointsPerThousand: Number(form.pointsPerThousand),
      redeemRate: Number(form.redeemRate),
    });
  };

  return (
    <div className="admin-page animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Loyalty Engine</h1>
        <p className="page-subtitle">Konfigurasi aturan poin loyalty untuk pelanggan</p>
      </div>

      <div className="loyalty-engine-grid">
        {/* Config Form */}
        <div>
          <form onSubmit={handleSave}>
            <div className="card" style={{ padding: 24, marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Star size={18} fill="var(--accent-gold)" color="var(--accent-gold)" />
                  <h2 style={{ fontSize: 16, fontWeight: 700 }}>Aturan Pengumpulan Poin</h2>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <input
                    type="checkbox"
                    name="loyaltyEnabled"
                    checked={form.loyaltyEnabled}
                    onChange={(e) => setForm((p) => ({ ...p, loyaltyEnabled: e.target.checked }))}
                    style={{ accentColor: 'var(--accent-gold)', width: 16, height: 16 }}
                  />
                  <span style={{ fontSize: 13, fontWeight: 600, color: form.loyaltyEnabled ? 'var(--accent-gold)' : 'var(--text-muted)' }}>
                    {form.loyaltyEnabled ? 'Sistem Aktif' : 'Sistem Nonaktif'}
                  </span>
                </label>
              </div>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">Deskripsi Aturan Poin</label>
                <input name="loyaltyRule" value={form.loyaltyRule} onChange={handleChange} className="form-input" placeholder="Contoh: Setiap Rp 1.000 = 1 Poin" />
              </div>
              <div className="form-grid-2" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label className="form-label">Poin per Rp 1.000</label>
                  <input name="pointsPerThousand" type="number" value={form.pointsPerThousand} onChange={handleChange} className="form-input" min={1} />
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Poin yang diberikan setiap kelipatan Rp 1.000</p>
                </div>
                <div className="form-group">
                  <label className="form-label">Poin untuk Redeem Rp 10.000</label>
                  <input name="redeemRate" type="number" value={form.redeemRate} onChange={handleChange} className="form-input" min={1} />
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Berapa poin = Rp 10.000 diskon</p>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 24, marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <Award size={18} color="var(--accent-gold)" />
                <h2 style={{ fontSize: 16, fontWeight: 700 }}>Jam Operasional</h2>
              </div>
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
            </div>

            <button type="submit" className="btn btn-primary">
              <Save size={16} /> Simpan Perubahan
            </button>
          </form>
        </div>

        {/* Preview */}
        <div style={{ opacity: form.loyaltyEnabled ? 1 : 0.4, pointerEvents: form.loyaltyEnabled ? 'auto' : 'none', transition: 'all 0.3s ease' }}>
          <div className="card-gold" style={{ padding: 24, borderRadius: 'var(--radius-xl)' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Gift size={16} />
              Preview Kalkulasi
            </h3>

            {[45000, 65000, 120000].map((price) => {
              const pts = Math.floor(price / 1000) * Number(form.pointsPerThousand);
              const redeemVal = Math.floor(pts / Number(form.redeemRate)) * 10000;
              return (
                <div key={price} style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 'var(--radius-md)', padding: '14px 16px', marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Layanan seharga</span>
                    <strong>{formatCurrency(price)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Poin didapat</span>
                    <span style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>+{pts} pts</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Nilai redeem</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatCurrency(redeemVal)}</span>
                  </div>
                </div>
              );
            })}

            <div style={{ display: 'flex', gap: 8, marginTop: 16, fontSize: 12, color: 'var(--text-secondary)', background: 'rgba(201,168,76,0.06)', padding: '10px 12px', borderRadius: 'var(--radius-md)' }}>
              <Info size={14} style={{ flexShrink: 0, color: 'var(--accent-gold)' }} />
              <span>Poin secara otomatis ditambahkan saat admin menekan tombol "Selesai" pada setiap transaksi.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
