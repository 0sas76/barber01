import { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import { useAuth } from '../../../context/AuthContext';
import { getAllUsers } from '../../../lib/firebase/db';
import { Users, Scissors, BookOpen, Star, TrendingUp, CheckCircle, Clock, Award, Wallet } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../../../data/mockData';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const { barbers, services, appointments } = useApp();
  const [customersCount, setCustomersCount] = useState(0);

  useEffect(() => {
    getAllUsers().then(allUsers => {
      setCustomersCount(allUsers.filter(u => u.role === 'customer').length);
    }).catch(console.error);
  }, []);

  const pending = appointments.filter((a) => a.status === 'pending');
  const done = appointments.filter((a) => a.status === 'done');
  const totalRevenue = done.reduce((sum, a) => sum + a.servicePrice, 0);
  const activeBarbers = barbers.filter((b) => b.status === 'active' || b.isActive === true);

  const stats = [
    { label: 'Reservasi Hari Ini', value: pending.length, icon: Clock, color: '#3498db', sub: `${done.length} telah selesai` },
    { label: 'Total Transaksi', value: done.length, icon: CheckCircle, color: '#27ae60', sub: 'Semua waktu' },
    { label: 'Total Pendapatan', value: formatCurrency(totalRevenue), icon: TrendingUp, color: '#c9a84c', sub: 'Dari layanan selesai' },
    { label: 'Total Pelanggan', value: customersCount, icon: Users, color: '#9b59b6', sub: 'Terdaftar' },
  ];

  const todayStr = new Date().toISOString().split('T')[0];
  const thisMonthStr = todayStr.substring(0, 7);
  const thisYearStr = todayStr.substring(0, 4);

  const todayAppts = appointments
    .filter((a) => a.date === todayStr || a.status === 'pending')
    .sort((a, b) => a.time.localeCompare(b.time));

  // Income calculations
  const incomeToday = done
    .filter((a) => a.date === todayStr)
    .reduce((sum, a) => sum + a.servicePrice, 0);

  const incomeMonth = done
    .filter((a) => a.date.startsWith(thisMonthStr))
    .reduce((sum, a) => sum + a.servicePrice, 0);

  const incomeYear = done
    .filter((a) => a.date.startsWith(thisYearStr))
    .reduce((sum, a) => sum + a.servicePrice, 0);

  // 7-day trend calculation
  const trendData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dailyIncome = done
      .filter((a) => a.date === dateStr)
      .reduce((sum, a) => sum + a.servicePrice, 0);
    trendData.push({
      name: d.toLocaleDateString('id-ID', { weekday: 'short' }),
      pendapatan: dailyIncome,
    });
  }

  const barberIncomes = barbers.map(b => {
    const bAppts = done.filter(a => a.barberId === b.id);
    return {
      ...b,
      today: bAppts.filter(a => a.date === todayStr).reduce((sum, a) => sum + a.servicePrice, 0),
      month: bAppts.filter(a => a.date.startsWith(thisMonthStr)).reduce((sum, a) => sum + a.servicePrice, 0),
      year: bAppts.filter(a => a.date.startsWith(thisYearStr)).reduce((sum, a) => sum + a.servicePrice, 0)
    };
  });

  return (
    <div className="admin-page animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Selamat datang di panel admin BarberPro</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="stat-card card">
              <div className="stat-icon" style={{ background: `${s.color}18`, color: s.color }}>
                <Icon size={22} />
              </div>
              <div className="stat-info">
                <p className="stat-val">{s.value}</p>
                <p className="stat-label">{s.label}</p>
                <p className="stat-sub">{s.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Income Stats Section */}
      <div className="dash-card card" style={{ marginBottom: '24px' }}>
        <div className="dash-card-header">
          <h2><Wallet size={16} /> Laporan Pemasukan Barbershop</h2>
        </div>
        <div className="income-grid">
          <div className="income-card">
            <p className="ic-label">Hari Ini</p>
            <p className="ic-val gradient-text">{formatCurrency(incomeToday)}</p>
          </div>
          <div className="income-card">
            <p className="ic-label">Bulan Ini</p>
            <p className="ic-val gradient-text">{formatCurrency(incomeMonth)}</p>
          </div>
          <div className="income-card">
            <p className="ic-label">Tahun Ini</p>
            <p className="ic-val gradient-text">{formatCurrency(incomeYear)}</p>
          </div>
        </div>
        
        <div style={{ height: 280, marginTop: 32 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16 }}>Tren Pendapatan (7 Hari Terakhir)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPendapatan" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c9a84c" stopOpacity={0.5}/>
                  <stop offset="95%" stopColor="#c9a84c" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: '#888', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#888', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(val) => `Rp${val/1000}k`} />
              <RechartsTooltip 
                contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                itemStyle={{ color: '#c9a84c', fontWeight: 700 }}
                formatter={(value) => formatCurrency(value)}
                labelStyle={{ color: '#aaa', marginBottom: '4px' }}
              />
              <Area type="monotone" dataKey="pendapatan" stroke="#c9a84c" strokeWidth={3} fillOpacity={1} fill="url(#colorPendapatan)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="dash-card card" style={{ marginBottom: '24px' }}>
        <div className="dash-card-header">
          <h2><Scissors size={16} /> Pemasukan per Barber</h2>
        </div>
        <div className="barber-income-list">
          {barberIncomes.map(b => (
            <div key={b.id} className="barber-income-item">
              <div className="bi-barber">
                <div className="bs-av" style={{ background: `linear-gradient(135deg, #c9a84c, #d4930a)` }}>
                  {b.name.charAt(0)}
                </div>
                <div>
                  <p className="bs-name">{b.name}</p>
                  <p className="bs-spec">{b.specialty}</p>
                </div>
              </div>
              <div className="bi-stats">
                <div className="bi-stat">
                  <span className="bi-stat-lbl">Hari Ini</span>
                  <span className="bi-stat-val">{formatCurrency(b.today)}</span>
                </div>
                <div className="bi-stat">
                  <span className="bi-stat-lbl">Bulan Ini</span>
                  <span className="bi-stat-val">{formatCurrency(b.month)}</span>
                </div>
                <div className="bi-stat">
                  <span className="bi-stat-lbl">Tahun Ini</span>
                  <span className="bi-stat-val gradient-text">{formatCurrency(b.year)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Today's appointments */}
        <div className="dash-card card">
          <div className="dash-card-header">
            <h2><BookOpen size={16} /> Reservasi Mendatang</h2>
            <span className="badge badge-blue">{pending.length} pending</span>
          </div>
          {todayAppts.slice(0, 6).length === 0 ? (
            <p className="empty-msg">Tidak ada reservasi pending</p>
          ) : (
            <div className="appt-mini-list">
              {todayAppts.slice(0, 6).map((a) => (
                <div key={a.id} className="appt-mini-item">
                  <div className="ami-time">{a.time}</div>
                  <div className="ami-info">
                    <p className="ami-name">{a.customerName}</p>
                    <p className="ami-detail">{a.serviceName} · {a.barberName}</p>
                  </div>
                  <span className={`badge ${a.status === 'done' ? 'badge-green' : 'badge-blue'}`}>
                    {a.status === 'done' ? 'Selesai' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Barber status */}
        <div className="dash-card card">
          <div className="dash-card-header">
            <h2><Scissors size={16} /> Status Barber</h2>
            <span className="badge badge-green">{activeBarbers.length} aktif</span>
          </div>
          <div className="barber-status-list">
            {barbers.map((b) => (
              <div key={b.id} className="barber-status-item">
                <div className="bs-av" style={{ background: `linear-gradient(135deg, #c9a84c, #d4930a)` }}>
                  {b.name.charAt(0)}
                </div>
                <div className="bs-info">
                  <p className="bs-name">{b.name}</p>
                  <p className="bs-spec">{b.specialty}</p>
                </div>
                <span className={`badge ${b.status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                  {b.status === 'active' ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick services summary */}
      <div className="service-summary card">
        <div className="dash-card-header">
          <h2><Star size={16} /> Layanan Tersedia</h2>
          <span className="badge badge-gold">{services.length} layanan</span>
        </div>
        <div className="svc-summary-grid">
          {services.map((s) => (
            <div key={s.id} className="svc-mini card-elevated">
              <p className="svc-mini-name">{s.name}</p>
              <p className="svc-mini-price gradient-text">{formatCurrency(s.price)}</p>
              {s.popular && <span className="badge badge-gold" style={{ fontSize: '10px', padding: '2px 6px' }}>Popular</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
