import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/common/Navbar'
import Landing from './pages/Landing'
import { LoginPage, RegisterPage } from './pages/auth/AuthPages'
import Setup from './pages/profile/Setup'
import Profile from './pages/profile/Profile'
import Analyse from './pages/analyse/Analyse'
import Results from './pages/results/Results'
import Wardrobe from './pages/wardrobe/Wardrobe'
import Pricing from './pages/payment/Pricing'
import PaymentSuccess from './pages/payment/PaymentSuccess'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-center"><div className="spinner" /></div>
  if (!user) return <Navigate to="/login" />
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"               element={<Landing />} />
        <Route path="/login"          element={user ? <Navigate to="/analyse" /> : <LoginPage />} />
        <Route path="/register"       element={user ? <Navigate to="/setup" /> : <RegisterPage />} />
        <Route path="/pricing"        element={<Pricing />} />
        <Route path="/payment-success" element={<ProtectedRoute><PaymentSuccess /></ProtectedRoute>} />
        <Route path="/setup"          element={<ProtectedRoute><Setup /></ProtectedRoute>} />
        <Route path="/analyse"        element={<ProtectedRoute><Analyse /></ProtectedRoute>} />
        <Route path="/results"        element={<ProtectedRoute><Results /></ProtectedRoute>} />
        <Route path="/wardrobe"       element={<ProtectedRoute><Wardrobe /></ProtectedRoute>} />
        <Route path="/profile"        element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="*"               element={<Navigate to="/" />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: '#1d1915',
              color: '#faf6ef',
              borderRadius: '14px',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '0.9rem',
            },
            success: { iconTheme: { primary: '#c08a2e', secondary: '#1d1915' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  )
}
