import { useAuth } from '../../../context/AuthContext';
import { useApp } from '../../../context/AppContext';
import { Star, Gift, Award, Crown, TrendingUp, ChevronRight, ShieldCheck, Clock, Check, Sparkles } from 'lucide-react';
import { formatCurrency, formatDate } from '../../../data/mockData';
import './Loyalty.css';

const TIERS = [
  { name: 'Bronze', min: 0, max: 199, color: '#cd7f32', icon: '🥉' },
  { name: 'Silver', min: 200, max: 499, color: '#C0C0C0', icon: '🥈' },
  { name: 'Gold', min: 500, max: 999, color: '#FFD700', icon: '🥇' },
  { name: 'Platinum', min: 1000, max: Infinity, color: '#E5E4E2', icon: '💎' },
];

export default function LoyaltyPage() {
  const { user } = useAuth();
  const { appointments, settings } = useApp();

  const pts = user?.loyaltyPoints || 0;
  const tier = TIERS.find((t) => pts >= t.min && pts <= t.max) || TIERS[0];
  const nextTier = TIERS[TIERS.indexOf(tier) + 1];
  const progress = nextTier
    ? ((pts - tier.min) / (nextTier.min - tier.min)) * 100
    : 100;

  const doneAppts = appointments
    .filter((a) => a.customerId === user?.id && a.status === 'done')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const redeemValue = Math.floor(pts / settings.redeemRate) * 10000;

  return (
    <div className="loyalty-page animate-fade-in">
      <div className="container">
        <h1 className="loyalty-page-title">
          <Star size={28} fill="var(--accent-gold)" color="var(--accent-gold)" />
          Loyalty <span className="gradient-text">Dashboard</span>
        </h1>

        {/* Points Hero Card */}
        <div className="loyalty-hero card-gold">
          <div className="lh-tier">
            <span className="tier-icon">{tier.icon}</span>
            <div>
              <p className="tier-name" style={{ color: tier.color }}>{tier.name} Member</p>
              <p className="tier-sub">
                {nextTier ? `${nextTier.min - pts} poin lagi untuk ${nextTier.name}` : 'Level tertinggi!'}
              </p>
            </div>
          </div>
          <div className="lh-center">
            <p className="lh-pts-label">Total Poin</p>
            <p className="lh-pts-value gradient-text">{pts.toLocaleString('id-ID')}</p>
            <div className="lh-progress">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
              </div>
              {nextTier && (
                <div className="lh-progress-labels">
                  <span>{tier.min}</span>
                  <span>{nextTier.min}</span>
                </div>
              )}
            </div>
          </div>
          <div className="lh-visits">
            <p className="lh-visit-num">{user?.totalVisits || 0}</p>
            <p className="lh-visit-label">Total Kunjungan</p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="loyalty-stats">
          <div className="lstat-card card-elevated">
            <Gift size={20} className="lstat-icon" />
            <div>
              <p className="lstat-value">{formatCurrency(redeemValue)}</p>
              <p className="lstat-label">Nilai Redeem</p>
            </div>
          </div>
          <div className="lstat-card card-elevated">
            <TrendingUp size={20} className="lstat-icon" />
            <div>
              <p className="lstat-value">{settings.pointsPerThousand} pts</p>
              <p className="lstat-label">Per Rp 1.000</p>
            </div>
          </div>
          <div className="lstat-card card-elevated">
            <Award size={20} className="lstat-icon" />
            <div>
              <p className="lstat-value">{settings.redeemRate} pts</p>
              <p className="lstat-label">= Rp 10.000</p>
            </div>
          </div>
        </div>

        {/* Loyalty Rule */}
        <div className="loyalty-rule card">
          <div className="rule-icon"><Star size={16} fill="var(--accent-gold)" /></div>
          <div>
            <p className="rule-title">Cara Mengumpulkan Poin</p>
            <p className="rule-desc">{settings.loyaltyRule} — Poin otomatis ditambahkan setiap kali cukur selesai.</p>
          </div>
        </div>

        {/* Tier Benefits */}
        <div className="tier-section">
          <h2 className="section-title" style={{ marginBottom: 20 }}>Tier & Keuntungan</h2>
          <div className="tier-grid">
            {TIERS.map((t) => (
              <div key={t.name} className={`tier-card card ${tier.name === t.name ? 'current-tier' : ''}`}>
                <span className="tier-card-icon">{t.icon}</span>
                <p className="tier-card-name" style={{ color: t.color }}>{t.name}</p>
                <p className="tier-card-range">
                  {t.max === Infinity ? `${t.min}+ poin` : `${t.min} – ${t.max} poin`}
                </p>
                {tier.name === t.name && <span className="current-badge badge badge-gold">Kamu disini</span>}
              </div>
            ))}
          </div>
        </div>

        {/* History */}
        <div className="loyalty-history">
          <h2 className="section-title" style={{ marginBottom: 20 }}>Riwayat Transaksi</h2>
          {doneAppts.length === 0 ? (
            <div className="empty-history card">
              <Clock size={32} />
              <p>Belum ada riwayat transaksi</p>
            </div>
          ) : (
            <div className="history-list">
              {doneAppts.map((a) => (
                <div key={a.id} className="history-item card">
                  <div className="history-icon">
                    <Star size={16} fill="var(--accent-gold)" />
                  </div>
                  <div className="history-info">
                    <p className="history-service">{a.serviceName}</p>
                    <p className="history-meta">dengan {a.barberName} · {a.date}</p>
                  </div>
                  <div className="history-pts">
                    <span className="hist-pts-val">+{a.loyaltyPoints} pts</span>
                    <span className="hist-price">{formatCurrency(a.servicePrice)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
