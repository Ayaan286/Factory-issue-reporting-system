import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { UserRole } from './types';

// Pages
import HomePage from './pages/HomePage';
import Login from './pages/Login';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';
import WorkerDashboard from './pages/WorkerDashboard';
import ManagerDashboard from './pages/ManagerDashboard';

// Context Providers
import { NotificationProvider } from './contexts/NotificationContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';

const PrivateRoute = ({ children, requiredRole }: { children: React.ReactNode; requiredRole?: UserRole }) => {
  const { user, loading, error } = useAuth();
  console.log('PrivateRoute - Loading:', loading, 'User:', user, 'Error:', error);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
          {error && (
            <div className="mt-4 p-4 bg-red-50 rounded-md">
              <p className="text-red-600 font-medium">Error:</p>
              <p className="text-red-500 mt-1">{error}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!user) {
    console.log('No user found, redirecting to login');
    return <Navigate to="/login" />;
  }

  if (requiredRole && user.role !== requiredRole) {
    console.log('User role mismatch, redirecting to correct dashboard');
    return <Navigate to={`/${user.role}-dashboard`} />;
  }

  return <>{children}</>;
};

// Auth callback component
const AuthCallback = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) {
      navigate(`/${user.role}-dashboard`);
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Verifying your email...</h2>
        <p className="text-gray-600">Please wait while we verify your email address.</p>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <LanguageProvider>
            <NotificationProvider>
              <AnimatePresence mode="wait">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/auth/callback" element={<AuthCallback />} />
                  <Route
                    path="/worker-dashboard"
                    element={
                      <PrivateRoute requiredRole={UserRole.WORKER}>
                        <WorkerDashboard />
                      </PrivateRoute>
                    }
                  />
                  <Route
                    path="/manager-dashboard"
                    element={
                      <PrivateRoute requiredRole={UserRole.MANAGER}>
                        <ManagerDashboard />
                      </PrivateRoute>
                    }
                  />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </AnimatePresence>
            </NotificationProvider>
          </LanguageProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;