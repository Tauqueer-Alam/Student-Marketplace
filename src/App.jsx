import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navigation from './components/Navigation';
import { Toaster } from 'react-hot-toast';

import NotesMarketplace from './pages/NotesMarketplace';
import SecondHandBooks from './pages/SecondHandBooks';
import Electronics from './pages/Electronics';
import HostelRoommates from './pages/HostelRoommates';
import TutorFreelance from './pages/TutorFreelance';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import ForgotPassword from './pages/ForgotPassword';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const AppContent = () => {
  const { user } = useAuth();

  return (
    <div className="app-layout">
      <Toaster position="top-center" reverseOrder={false} />
      <main>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/" element={<ProtectedRoute><NotesMarketplace /></ProtectedRoute>} />
          <Route path="/books" element={<ProtectedRoute><SecondHandBooks /></ProtectedRoute>} />
          <Route path="/electronics" element={<ProtectedRoute><Electronics /></ProtectedRoute>} />
          <Route path="/hostel" element={<ProtectedRoute><HostelRoommates /></ProtectedRoute>} />
          <Route path="/freelance" element={<ProtectedRoute><TutorFreelance /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {user && <Navigation />}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
