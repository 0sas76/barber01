import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Scissors, Eye, EyeOff, Mail, Lock, User } from 'lucide-react';
import './Auth.css';

export default function AuthPage() {
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'login') {
      const user = await login(form.email, form.password);
      if (user) {
        navigate(user.role === 'admin' ? '/admin' : '/home');
      }
    } else {
      const user = await register(form.name, form.email, form.password);
      if (user) navigate('/home');
    }
  };

  return (
    <div className="auth-page">
      {/* Decorative background */}
      <div className="auth-bg">
        <div className="auth-bg-circle c1" />
        <div className="auth-bg-circle c2" />
        <div className="auth-bg-line" />
      </div>

      <div className="auth-container">
        {/* Left panel - branding */}
        <div className="auth-branding">
          <div className="auth-logo">
            <Scissors size={28} />
          </div>
          <h1 className="auth-brand-name">BarberPro</h1>
          <p className="auth-brand-tagline">
            Gaya terbaik, pengalaman premium. Reservasi cukur kini lebih mudah dari sebelumnya.
          </p>
          <div className="auth-features">
            {['Reservasi Online Cepat', 'Pilih Barber Favoritmu', 'Kumpulkan Poin Loyalty', 'Katalog Gaya Terlengkap'].map((f) => (
              <div key={f} className="auth-feat-item">
                <div className="auth-feat-dot" />
                <span>{f}</span>
              </div>
            ))}
          </div>

        </div>

        {/* Right panel - form */}
        <div className="auth-form-panel">
          <div className="auth-card">
            {/* Tabs */}
            <div className="auth-tabs">
              <button
                className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => setMode('login')}
              >
                Masuk
              </button>
              <button
                className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
                onClick={() => setMode('register')}
              >
                Daftar
              </button>
            </div>

            <h2 className="auth-title">
              {mode === 'login' ? 'Selamat Datang Kembali' : 'Buat Akun Baru'}
            </h2>
            <p className="auth-subtitle">
              {mode === 'login'
                ? 'Masuk untuk melanjutkan sesi Anda'
                : 'Bergabung dan nikmati layanan premium kami'}
            </p>

            <form onSubmit={handleSubmit} className="auth-form">
              {mode === 'register' && (
                <div className="form-group">
                  <label className="form-label">Nama Lengkap</label>
                  <div className="input-icon-wrapper">
                    <User size={16} className="input-icon" />
                    <input
                      type="text"
                      name="name"
                      placeholder="Nama kamu"
                      value={form.name}
                      onChange={handleChange}
                      className="form-input input-with-icon"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Email</label>
                <div className="input-icon-wrapper">
                  <Mail size={16} className="input-icon" />
                  <input
                    type="email"
                    name="email"
                    placeholder="email@contoh.com"
                    value={form.email}
                    onChange={handleChange}
                    className="form-input input-with-icon"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="input-icon-wrapper">
                  <Lock size={16} className="input-icon" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    name="password"
                    placeholder="Password kamu"
                    value={form.password}
                    onChange={handleChange}
                    className="form-input input-with-icon"
                    required
                  />
                  <button
                    type="button"
                    className="input-icon-right"
                    onClick={() => setShowPass(!showPass)}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
                {loading ? <span className="loading-dots">...</span> : (mode === 'login' ? 'Masuk Sekarang' : 'Buat Akun')}
              </button>
            </form>

            <p className="auth-switch">
              {mode === 'login' ? 'Belum punya akun? ' : 'Sudah punya akun? '}
              <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="auth-switch-btn">
                {mode === 'login' ? 'Daftar gratis' : 'Masuk sekarang'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
