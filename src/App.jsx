import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';

// Pages
import AuthPage from './pages/Auth/AuthPage';
import HomePage from './pages/Customer/Home/HomePage';
import LookbookPage from './pages/Customer/Lookbook/LookbookPage';
import BookingPage from './pages/Customer/Booking/BookingPage';
import LoyaltyPage from './pages/Customer/Loyalty/LoyaltyPage';
import AdminDashboard from './pages/Admin/Dashboard/AdminDashboard';
import BarbersPage from './pages/Admin/Barbers/BarbersPage';
import ServicesPage from './pages/Admin/Services/ServicesPage';
import AppointmentsPage from './pages/Admin/Appointments/AppointmentsPage';
import LoyaltyEnginePage from './pages/Admin/LoyaltyEngine/LoyaltyEnginePage';
import SettingsPage from './pages/Admin/Settings/SettingsPage';

// Layouts
import Navbar from './components/Navbar/Navbar';
import Sidebar from './components/Sidebar/Sidebar';

// ---- Loading Splash (while Firebase resolves auth) ----
function AppLoadingScreen() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: '#0f0f0f', flexDirection: 'column', gap: '16px',
    }}>
      <div style={{
        width: '40px', height: '40px', borderRadius: '50%',
        border: '3px solid #2a2a2a', borderTop: '3px solid #c9a84c',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <span style={{ color: '#c9a84c', fontFamily: 'sans-serif', fontSize: '14px' }}>Memuat...</span>
    </div>
  );
}

// ---- Route Guards ----
function RequireAuth({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <AppLoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />;
  return children;
}

// ---- Layouts ----
function CustomerLayout() {
  return (
    <div className="customer-layout">
      <Navbar />
      <main>
        <Outlet />
      </main>
    </div>
  );
}

function AdminLayout() {
  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  );
}

// ---- Root (redirect based on role) ----
function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Root */}
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<AuthPage />} />

      {/* Customer Routes */}
      <Route element={<RequireAuth role="customer"><CustomerLayout /></RequireAuth>}>
        <Route path="/home" element={<HomePage />} />
        <Route path="/lookbook" element={<LookbookPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/loyalty" element={<LoyaltyPage />} />
      </Route>

      {/* Admin Routes */}
      <Route element={<RequireAuth role="admin"><AdminLayout /></RequireAuth>}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/appointments" element={<AppointmentsPage />} />
        <Route path="/admin/barbers" element={<BarbersPage />} />
        <Route path="/admin/services" element={<ServicesPage />} />
        <Route path="/admin/loyalty" element={<LoyaltyEnginePage />} />
        <Route path="/admin/settings" element={<SettingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#1c1c1c',
                color: '#f4f0e8',
                border: '1px solid #2a2a2a',
                borderRadius: '12px',
                fontSize: '14px',
                padding: '12px 16px',
              },
              success: {
                iconTheme: { primary: '#c9a84c', secondary: '#000' },
              },
            }}
          />
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
