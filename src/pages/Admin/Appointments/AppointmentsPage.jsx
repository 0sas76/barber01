import { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { useAuth } from '../../../context/AuthContext';
import { CheckCircle, Clock, Filter, User, XCircle } from 'lucide-react';
import { formatCurrency } from '../../../data/mockData';
import '../Dashboard/AdminDashboard.css';

export default function AppointmentsPage() {
  const { appointments, completeAppointment, cancelAppointment } = useApp();
  const { addPoints } = useAuth();
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all'
    ? appointments
    : appointments.filter((a) => a.status === filter);

  const sorted = [...filtered].sort((a, b) => {
    if (a.status === 'pending' && b.status !== 'pending') return -1;
    if (a.status !== 'pending' && b.status === 'pending') return 1;
    return `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`);
  });

  return (
    <div className="admin-page animate-fade-in">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Reservasi</h1>
          <p className="page-subtitle">{appointments.length} total reservasi</p>
        </div>
        <div className="appt-filter-tabs">
          {[['all', 'Semua'], ['pending', 'Pending'], ['done', 'Selesai'], ['cancelled', 'Batal']].map(([val, label]) => (
            <button key={val} className={`cat-tab ${filter === val ? 'active' : ''}`} onClick={() => setFilter(val)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Pelanggan</th>
              <th>Layanan</th>
              <th>Barber</th>
              <th>Tanggal & Waktu</th>
              <th>Harga</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((a) => (
              <tr key={a.id}>
                <td data-label="Pelanggan">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #c9a84c, #a07c30)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#000', flexShrink: 0 }}>
                      {a.customerName.charAt(0)}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: 13 }}>{a.customerName}</p>
                      {a.hairstyleRef && <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Ref: {a.hairstyleRef}</p>}
                    </div>
                  </div>
                </td>
                <td data-label="Layanan">
                  <p style={{ fontWeight: 600, fontSize: 13 }}>{a.serviceName}</p>
                </td>
                <td data-label="Barber" style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{a.barberName}</td>
                <td data-label="Jadwal">
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600 }}>{a.date}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.time} WIB</p>
                  </div>
                </td>
                <td data-label="Harga" style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>{formatCurrency(a.servicePrice)}</td>
                <td data-label="Status">
                  <span className={`badge ${a.status === 'done' ? 'badge-green' : a.status === 'cancelled' ? 'badge-gray' : 'badge-blue'}`}>
                    {a.status === 'done' ? 'Selesai' : a.status === 'cancelled' ? 'Batal' : 'Pending'}
                  </span>
                </td>
                <td data-label="Aksi">
                  {a.status === 'pending' ? (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => completeAppointment(a.id, addPoints)}
                      >
                        <CheckCircle size={13} /> Selesai
                      </button>
                      <button
                        className="btn btn-sm"
                        style={{ background: 'rgba(231, 76, 60, 0.1)', color: '#e74c3c', border: '1px solid rgba(231, 76, 60, 0.2)' }}
                        onClick={() => {
                          if (window.confirm('Yakin ingin membatalkan reservasi ini?')) {
                            cancelAppointment(a.id);
                          }
                        }}
                      >
                        <XCircle size={13} /> Batal
                      </button>
                    </div>
                  ) : a.status === 'done' ? (
                    <div>
                      <span style={{ fontSize: 12, color: 'var(--accent-gold)' }}>+{a.loyaltyPoints} pts</span>
                    </div>
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Dibatalkan</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sorted.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
            Tidak ada reservasi ditemukan
          </div>
        )}
      </div>
    </div>
  );
}
