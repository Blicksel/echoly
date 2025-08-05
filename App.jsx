import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import CreatorDashboard from './pages/CreatorDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children, requireRole = null }) => {
  const { isAuthenticated, isVerified, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="echoly-pulse">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isVerified) {
    return <Navigate to="/verify-otp" replace />;
  }

  if (requireRole && user?.role !== requireRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

// Public Route Component (redirect if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isVerified, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="echoly-pulse">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (isAuthenticated && isVerified) {
    return <Navigate to="/creator/dashboard" replace />;
  }

  return children;
};

// Landing Page Component
const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <div className="echoly-fade-in">
            <h1 className="text-6xl md:text-8xl font-bold mb-6">
              <span className="echoly-gradient-text">echoly.live</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8">
              Where creators' voices echo through innovation
            </p>
            <p className="text-lg text-muted-foreground mb-12 max-w-2xl mx-auto">
              A human-centered platform that amplifies your creative voice through technology. 
              Join a community where emotional storytelling meets intelligent digital structure.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="/register" 
                className="echoly-button px-8 py-4 rounded-lg font-semibold text-lg inline-block"
              >
                Start Creating
              </a>
              <a 
                href="/login" 
                className="px-8 py-4 rounded-lg font-semibold text-lg border border-border hover:bg-secondary/50 transition-colors"
              >
                Sign In
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Unauthorized Page
const UnauthorizedPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-8">You don't have permission to access this page.</p>
        <a href="/creator/dashboard" className="echoly-button px-6 py-3 rounded-lg">
          Go to Dashboard
        </a>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-background">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } />
            <Route path="/register" element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } />
            <Route path="/verify-otp" element={<VerifyOTP />} />
            
            {/* Protected Creator Routes */}
            <Route path="/creator/dashboard" element={
              <ProtectedRoute requireRole="creator">
                <CreatorDashboard />
              </ProtectedRoute>
            } />
            
            {/* Utility Routes */}
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

