import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useApp } from '../../../context/AppContext';
import { Scissors, Star, Calendar, ChevronRight, ArrowRight, Clock, Award, Users } from 'lucide-react';
import { formatCurrency, getInitials } from '../../../data/mockData';
import './Home.css';

const HAIR_COLORS = [
  '#c9a84c','#a07c30','#d4930a','#8b6914','#e8c97a','#c0392b','#6c3a8a','#2471a3'
];

function BarberAvatar({ name, size = 60 }) {
  const idx = name.charCodeAt(0) % HAIR_COLORS.length;
  return (
    <div
      className="barber-avatar-circle"
      style={{ width: size, height: size, background: `linear-gradient(135deg, ${HAIR_COLORS[idx]}, ${HAIR_COLORS[(idx+2)%HAIR_COLORS.length]})` }}
    >
      <span style={{ fontSize: size * 0.35, fontWeight: 700, color: '#000' }}>{getInitials(name)}</span>
    </div>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  const { barbers, services, appointments } = useApp();

  const userAppointments = appointments.filter((a) => a.customerId === user?.id);
  const upcomingAppt = userAppointments.find((a) => a.status === 'pending');
  const activeBarbers = barbers.filter((b) => b.status === 'active');
  const popularServices = services.filter((s) => s.popular);

  return (
    <div className="home-page animate-fade-in">
      {/* Hero */}
      <section className="home-hero">
        <div className="hero-bg-pattern" />
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge badge badge-gold">
              <Star size={12} fill="currentColor" />
              Premium Barbershop Experience
            </div>
            <h1 className="hero-title">
              Tampil <span className="gradient-text">Percaya Diri</span><br />
              Setiap Hari
            </h1>
            <p className="hero-subtitle">
              Reservasi cukur online, pilih barber favorit, dan kumpulkan poin reward. 
              Semua dalam satu platform.
            </p>
            <div className="hero-cta">
              <Link to="/booking" className="btn btn-primary btn-lg">
                <Calendar size={18} />
                Book Sekarang
              </Link>
              <Link to="/lookbook" className="btn btn-secondary btn-lg">
                Lihat Katalog
                <ArrowRight size={18} />
              </Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat">
                <span className="stat-value gradient-text">1,200+</span>
                <span className="stat-label">Pelanggan Puas</span>
              </div>
              <div className="stat-divider" />
              <div className="hero-stat">
                <span className="stat-value gradient-text">4.8★</span>
                <span className="stat-label">Rating Rata-rata</span>
              </div>
              <div className="stat-divider" />
              <div className="hero-stat">
                <span className="stat-value gradient-text">5+</span>
                <span className="stat-label">Barber Profesional</span>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-card-stack">
              <div className="hero-card-main card-gold animate-pulse-gold">
                <div className="hero-card-icon"><Scissors size={28} /></div>
                <p className="hero-card-title">Booking Cepat</p>
                <p className="hero-card-desc">3 langkah mudah</p>
              </div>
              <div className="hero-card-secondary card-elevated">
                <Award size={18} className="hcs-icon" />
                <span>Loyalty Points</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Appointment Banner */}
      {upcomingAppt && (
        <section className="upcoming-banner container animate-fade-in">
          <div className="card gold-border upcoming-card">
            <div className="upcoming-icon">
              <Calendar size={20} />
            </div>
            <div className="upcoming-info">
              <p className="upcoming-label">Reservasi Mendatang</p>
              <p className="upcoming-title">{upcomingAppt.serviceName} · {upcomingAppt.barberName}</p>
              <p className="upcoming-time">
                <Clock size={12} />
                {upcomingAppt.date} pukul {upcomingAppt.time}
              </p>
            </div>
            <span className="badge badge-gold">Pending</span>
          </div>
        </section>
      )}

      {/* Loyalty Summary */}
      <section className="loyalty-summary container">
        <div className="loyalty-card card-elevated">
          <div className="loyalty-icon"><Star size={22} fill="var(--accent-gold)" /></div>
          <div className="loyalty-info">
            <p className="loyalty-pts-label">Poin Kamu</p>
            <p className="loyalty-pts-value gradient-text">{user?.loyaltyPoints || 0} pts</p>
          </div>
          <div className="loyalty-visits">
            <p className="loyalty-visits-num">{user?.totalVisits || 0}</p>
            <p className="loyalty-visits-label">Total Kunjungan</p>
          </div>
          <Link to="/loyalty" className="btn btn-gold-outline btn-sm">
            Lihat Detail <ChevronRight size={14} />
          </Link>
        </div>
      </section>

      {/* Popular Services */}
      <section className="home-section container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Layanan Populer</h2>
            <p className="section-subtitle">Pilihan terfavorit pelanggan kami</p>
          </div>
          <Link to="/booking" className="btn btn-ghost btn-sm">
            Lihat Semua <ChevronRight size={14} />
          </Link>
        </div>
        <div className="services-grid">
          {popularServices.map((svc) => (
            <div key={svc.id} className="service-card card">
              <div className="service-img-placeholder">
                <Scissors size={32} />
                <span className="service-cat-badge badge badge-gold">{svc.category}</span>
              </div>
              <div className="service-card-body">
                <h3 className="service-card-name">{svc.name}</h3>
                <p className="service-card-desc">{svc.description}</p>
                <div className="service-card-footer">
                  <div>
                    <span className="service-price">{formatCurrency(svc.price)}</span>
                    <span className="service-duration"> · {svc.duration} mnt</span>
                  </div>
                  <Link to={`/booking?service=${svc.id}`} className="btn btn-primary btn-sm">
                    Pilih
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Our Barbers */}
      <section className="home-section container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Tim Barber Kami</h2>
            <p className="section-subtitle">Profesional berpengalaman siap melayani</p>
          </div>
        </div>
        <div className="barbers-row">
          {activeBarbers.map((b) => (
            <div key={b.id} className="barber-mini-card card">
              <BarberAvatar name={b.name} size={64} />
              <h4 className="bmini-name">{b.name}</h4>
              <p className="bmini-spec">{b.specialty}</p>
              <div className="bmini-rating">
                <Star size={12} fill="var(--accent-gold)" color="var(--accent-gold)" />
                <span>{b.rating}</span>
                <span className="text-muted">({b.reviews})</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="home-cta-section container">
        <div className="home-cta-card card-gold">
          <h2>Siap Tampil Maksimal?</h2>
          <p>Booking sekarang dan dapatkan pengalaman grooming premium bersama BarberPro</p>
          <Link to="/booking" className="btn btn-primary btn-lg">
            <Calendar size={18} /> Book Sekarang
          </Link>
        </div>
      </section>
    </div>
  );
}
