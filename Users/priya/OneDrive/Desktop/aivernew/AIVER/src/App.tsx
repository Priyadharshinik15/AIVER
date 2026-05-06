import { Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { useAppContext } from './context/AppContext';
import Splash from './pages/Splash.tsx';
import Onboarding from './pages/Onboarding.tsx';
import Auth from './pages/Auth.tsx';
import Home from './pages/Home.tsx';
import Alerts from './pages/Alerts.tsx';
import Settings from './pages/Settings.tsx';
import Profile from './pages/Profile.tsx';
import BottomNav from './components/BottomNav.tsx';

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { user, authReady } = useAppContext();
  if (!authReady) return <Splash />;
  return user ? children : <Navigate to="/auth" replace />;
};

function App() {
  const location = useLocation();
  const { user, onboardingComplete } = useAppContext();

  const initial = !user ? '/auth' : onboardingComplete ? '/home' : '/onboarding';

  return (
    <div className="min-h-screen text-slate-100" style={{ background: '#020817' }}>
      <Routes location={location}>
        <Route path="/" element={<Navigate to={initial} replace />} />
        <Route path="/splash" element={<Splash />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/alerts" element={<ProtectedRoute><Alerts /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {user && <BottomNav />}
    </div>
  );
}

export default App;
