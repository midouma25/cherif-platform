import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute, AdminRoute, SuperAdminRoute } from './components/RouteGuards';
import MainLayout from './layouts/MainLayout';
import AccessibilityControls from './components/AccessibilityControls';
import LandingPage from './pages/LandingPage';
import Systems from './pages/Systems';
import Pulse from './pages/Pulse';
import ArticleDetails from './pages/ArticleDetails';
import Forge from './pages/Forge';
import CrashCourseDetails from './pages/CrashCourseDetails';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import AdminStudio from './pages/AdminStudio';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import Decks from './pages/Decks';
import DeckDetails from './pages/DeckDetails';
import Vault from './pages/Vault';

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div
            className="bg-[#030712] min-h-screen text-slate-300 font-sans flex flex-col overflow-x-hidden selection:bg-cyan-500/30 selection:text-cyan-100 transition-colors duration-300"
            dir="rtl"
          >
            <MainLayout>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/systems" element={<Systems />} />
                <Route path="/pulse" element={<Pulse />} />
                <Route path="/article/:id" element={<ArticleDetails />} />
                <Route path="/forge" element={<Forge />} />
                <Route path="/forge/:id" element={<CrashCourseDetails />} />
                <Route path="/decks" element={<Decks />} />
                <Route path="/decks/:slug" element={<DeckDetails />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/vault" element={<Vault />} />
                <Route path="*" element={<Navigate to="/" replace />} />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route path="/admin" element={<Navigate to="/studio" replace />} />
                <Route
                  path="/studio"
                  element={
                    <AdminRoute>
                      <AdminStudio />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/super-admin"
                  element={
                    <SuperAdminRoute>
                      <SuperAdminDashboard />
                    </SuperAdminRoute>
                  }
                />
              </Routes>
            </MainLayout>
            <AccessibilityControls />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;