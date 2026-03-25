import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useApp } from '../../../context/AppContext';
import { formatCurrency, timeSlots, getInitials } from '../../../data/mockData';
import {
  Scissors, User, Calendar, ChevronRight, ChevronLeft,
  Check, Bell, BellOff, Star, Clock
} from 'lucide-react';
import './Booking.css';

const STEPS = ['Pilih Layanan', 'Pilih Barber', 'Pilih Jadwal'];
const HAIR_COLORS = ['#c9a84c','#a07c30','#d4930a','#8b6914','#e8c97a'];

function BarberAv({ name, size = 56 }) {
  const idx = name.charCodeAt(0) % HAIR_COLORS.length;
  return (
    <div className="barber-av-circle" style={{ width: size, height: size, background: `linear-gradient(135deg, ${HAIR_COLORS[idx]}, ${HAIR_COLORS[(idx+2)%HAIR_COLORS.length]})` }}>
      <span style={{ fontSize: size*0.35, fontWeight: 700, color: '#000' }}>{getInitials(name)}</span>
    </div>
  );
}

export default function BookingPage() {
  const { user } = useAuth();
  const { services, barbers, appointments, createAppointment } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(0);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedBarber, setSelectedBarber] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [notif, setNotif] = useState(false);
  const [hairstyleRef, setHairstyleRef] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    const svcId = searchParams.get('service');
    if (svcId) {
      const svc = services.find((s) => s.id === svcId);
      if (svc) { setSelectedService(svc); setStep(1); }
    }
  }, []);

  const activeBarbers = barbers.filter((b) => b.status === 'active');

  // Calendar Logic
  const today = new Date();
  today.setHours(0,0,0,0);
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  const prevMonth = () => {
    const prev = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
    // don't allow going back if prev month is fully in the past
    const currentMonthForToday = new Date(today.getFullYear(), today.getMonth(), 1);
    if (prev >= currentMonthForToday) {
      setCurrentMonth(prev);
    }
  };

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay(); // 0 is Sunday
  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const monthName = currentMonth.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const weekDays = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const maxBookingDate = new Date(today);
  maxBookingDate.setDate(today.getDate() + 30); // 30 days max reservation

  const bookedSlots = appointments
    .filter((a) => a.barberId === selectedBarber?.id && a.date === selectedDate && a.status === 'pending')
    .map((a) => a.time);

  const handleBook = () => {
    if (!user) return;
    createAppointment({
      customerId: user.id,
      customerName: user.name,
      barberId: selectedBarber.id,
      barberName: selectedBarber.name,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      servicePrice: selectedService.price,
      date: selectedDate,
      time: selectedTime,
      notificationEnabled: notif,
      hairstyleRef: hairstyleRef || null,
    });
    setDone(true);
  };

  if (done) {
    return (
      <div className="booking-done animate-fade-in">
        <div className="done-card card-gold">
          <div className="done-icon"><Check size={36} /></div>
          <h2>Booking Berhasil! 🎉</h2>
          <p>Reservasimu telah dikonfirmasi. Datanglah tepat waktu!</p>
          <div className="done-summary">
            <div className="done-row"><span>Layanan</span><strong>{selectedService.name}</strong></div>
            <div className="done-row"><span>Barber</span><strong>{selectedBarber.name}</strong></div>
            <div className="done-row"><span>Tanggal</span><strong>{selectedDate}</strong></div>
            <div className="done-row"><span>Waktu</span><strong>{selectedTime}</strong></div>
            <div className="done-row"><span>Total</span><strong className="gradient-text">{formatCurrency(selectedService.price)}</strong></div>
          </div>
          <div className="done-note">💳 Pembayaran dilakukan di tempat (Tunai / QRIS)</div>
          <button className="btn btn-primary" onClick={() => navigate('/home')}>Kembali ke Beranda</button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page animate-fade-in">
      <div className="container">
        <h1 className="booking-title">Book <span className="gradient-text">Jadwal Cukur</span></h1>

        {/* Step Indicator */}
        <div className="booking-steps">
          {STEPS.map((s, i) => (
            <div key={i} className={`step-item ${i <= step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
              <div className="step-num">
                {i < step ? <Check size={14} /> : i + 1}
              </div>
              <span className="step-label">{s}</span>
              {i < STEPS.length - 1 && <div className="step-line" />}
            </div>
          ))}
        </div>

        <div className="booking-content">
          {/* STEP 0: PILIH LAYANAN */}
          {step === 0 && (
            <div className="booking-step animate-fade-in">
              <h2 className="step-title">Pilih Layanan</h2>
              <div className="service-select-grid">
                {services.map((svc) => (
                  <div
                    key={svc.id}
                    className={`service-select-card card ${selectedService?.id === svc.id ? 'selected' : ''}`}
                    onClick={() => setSelectedService(svc)}
                  >
                    <div className="ssc-icon"><Scissors size={22} /></div>
                    <div className="ssc-info">
                      <h3 className="ssc-name">{svc.name}</h3>
                      <p className="ssc-cat badge badge-gray">{svc.category}</p>
                      <p className="ssc-price">{formatCurrency(svc.price)}</p>
                      <p className="ssc-dur"><Clock size={11} /> {svc.duration} mnt</p>
                    </div>
                    {selectedService?.id === svc.id && (
                      <div className="ssc-check"><Check size={16} /></div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 1: PILIH BARBER */}
          {step === 1 && (
            <div className="booking-step animate-fade-in">
              <h2 className="step-title">Pilih Barber</h2>
              <div className="barber-select-grid">
                {activeBarbers.map((b) => (
                  <div
                    key={b.id}
                    className={`barber-select-card card ${selectedBarber?.id === b.id ? 'selected' : ''}`}
                    onClick={() => setSelectedBarber(b)}
                  >
                    <BarberAv name={b.name} size={64} />
                    <h3 className="bsc-name">{b.name}</h3>
                    <p className="bsc-spec">{b.specialty}</p>
                    <div className="bsc-rating">
                      <Star size={12} fill="var(--accent-gold)" color="var(--accent-gold)" />
                      {b.rating} ({b.reviews})
                    </div>
                    <p className="bsc-exp">{b.experience} pengalaman</p>
                    {selectedBarber?.id === b.id && (
                      <div className="bsc-check"><Check size={16} /></div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: PILIH JADWAL */}
          {step === 2 && (
            <div className="booking-step animate-fade-in">
              <h2 className="step-title">Pilih Tanggal & Waktu</h2>
              
              <div className="schedule-grid">
                {/* Date picker */}
                <div>
                  <p className="schedule-section-label">Tanggal</p>
                  <div className="custom-calendar card">
                    <div className="calendar-header">
                      <button onClick={prevMonth} className="cal-nav-btn"><ChevronLeft size={16}/></button>
                      <span className="cal-month-title">{monthName}</span>
                      <button onClick={nextMonth} className="cal-nav-btn"><ChevronRight size={16}/></button>
                    </div>
                    <div className="calendar-grid-header">
                      {weekDays.map(d => <span key={d}>{d}</span>)}
                    </div>
                    <div className="calendar-grid-days">
                      {blanks.map(b => <div key={`blank-${b}`} className="cal-day empty"></div>)}
                      {days.map(d => {
                        const dateObj = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d);
                        dateObj.setHours(0,0,0,0);
                        const isPast = dateObj < today;
                        const isTooFar = dateObj > maxBookingDate;
                        const disabled = isPast || isTooFar;
                        
                        // YYYY-MM-DD format
                        const yyyy = dateObj.getFullYear();
                        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
                        const dd = String(dateObj.getDate()).padStart(2, '0');
                        const dateStr = `${yyyy}-${mm}-${dd}`;
                        
                        const isSelected = selectedDate === dateStr;
                        const isToday = dateObj.getTime() === today.getTime();
                        
                        return (
                          <button 
                            key={d} 
                            className={`cal-day ${isSelected ? 'selected' : ''} ${isToday && !isSelected ? 'today' : ''} ${disabled ? 'disabled' : ''}`}
                            onClick={() => { if(!disabled) { setSelectedDate(dateStr); setSelectedTime(''); } }}
                            disabled={disabled}
                          >
                            {d}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time slots */}
                  {selectedDate && (
                    <div className="time-section">
                      <p className="schedule-section-label">Waktu</p>
                      <div className="time-grid">
                        {timeSlots.map((t) => {
                          const isBooked = bookedSlots.includes(t);
                          return (
                            <button
                              key={t}
                              className={`time-chip ${selectedTime === t ? 'selected' : ''} ${isBooked ? 'booked' : ''}`}
                              onClick={() => !isBooked && setSelectedTime(t)}
                              disabled={isBooked}
                            >
                              {t}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Options */}
                <div className="schedule-options">
                  <div className="schedule-card card-elevated">
                    <p className="schedule-section-label">Referensi Gaya (Opsional)</p>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Contoh: Skin Fade, Quiff..."
                      value={hairstyleRef}
                      onChange={(e) => setHairstyleRef(e.target.value)}
                    />
                  </div>
                  <div className="schedule-card card-elevated notif-card">
                    <div className="notif-info">
                      <p className="notif-title">Aktifkan Notifikasi</p>
                      <p className="notif-sub">Terima pengingat sebelum jadwal dimulai</p>
                    </div>
                    <button
                      className={`notif-toggle ${notif ? 'on' : 'off'}`}
                      onClick={() => setNotif(!notif)}
                    >
                      {notif ? <Bell size={16} /> : <BellOff size={16} />}
                      {notif ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  {/* Summary */}
                  {selectedService && selectedBarber && (
                    <div className="booking-summary card-gold">
                      <p className="bs-title">Ringkasan Booking</p>
                      <div className="bs-row"><span>Layanan</span><strong>{selectedService.name}</strong></div>
                      <div className="bs-row"><span>Barber</span><strong>{selectedBarber.name}</strong></div>
                      {selectedDate && <div className="bs-row"><span>Tanggal</span><strong>{selectedDate}</strong></div>}
                      {selectedTime && <div className="bs-row"><span>Waktu</span><strong>{selectedTime}</strong></div>}
                      <div className="bs-divider" />
                      <div className="bs-row total"><span>Total</span><strong className="gradient-text">{formatCurrency(selectedService.price)}</strong></div>
                      <p className="bs-note">💳 Bayar di tempat (Tunai / QRIS)</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="booking-nav">
            {step > 0 && (
              <button className="btn btn-secondary" onClick={() => setStep(step - 1)}>
                <ChevronLeft size={16} /> Kembali
              </button>
            )}
            {step < 2 ? (
              <button
                className="btn btn-primary"
                onClick={() => setStep(step + 1)}
                disabled={
                  (step === 0 && !selectedService) ||
                  (step === 1 && !selectedBarber)
                }
              >
                Lanjut <ChevronRight size={16} />
              </button>
            ) : (
              <button
                className="btn btn-primary"
                onClick={handleBook}
                disabled={!selectedDate || !selectedTime}
              >
                <Check size={16} /> Konfirmasi Booking
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
