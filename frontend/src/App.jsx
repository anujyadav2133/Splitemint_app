import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link, useNavigate } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import CreateGroup from './components/CreateGroup';
import GroupDetails from './components/GroupDetails';
import AddExpense from './components/AddExpense';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/useAuth';
import './App.css';

// Navigation Component
function Navigation() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated()) {
    return (
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/dashboard">
            <i className="bi bi-cash-coin me-2"></i>
            SplitMint
          </Link>
          <div className="navbar-nav ms-auto">
            <Link className="nav-link" to="/login">
              <i className="bi bi-box-arrow-in-right me-1"></i>
              Login
            </Link>
            <Link className="nav-link" to="/signup">
              <i className="bi bi-person-plus me-1"></i>
              Sign Up
            </Link>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold text-primary" to="/dashboard">
          <i className="bi bi-cash-coin me-2"></i>
          SplitMint
        </Link>

        <div className="navbar-nav ms-auto d-flex align-items-center">
          <Link className="nav-link me-3" to="/dashboard">
            <i className="bi bi-house-door me-1"></i>
            Dashboard
          </Link>

          <div className="d-flex align-items-center">
            <div className="d-flex align-items-center me-3">
              <div className="avatar-circle-sm me-2">
                <i className="bi bi-person-circle text-primary"></i>
              </div>
              <span className="fw-medium text-dark">{user?.username}</span>
            </div>

            <button
              onClick={handleLogout}
              className="btn btn-outline-danger btn-sm"
              title="Logout"
            >
              <i className="bi bi-box-arrow-right me-1"></i>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function AppContent() {
  return (
    <Router>
      <div>
        <Navigation />
        <Routes>
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/create-group" element={<ProtectedRoute><CreateGroup /></ProtectedRoute>} />
          <Route path="/group/:groupId" element={<ProtectedRoute><GroupDetails /></ProtectedRoute>} />
          <Route path="/group/:groupId/add-expense" element={<ProtectedRoute><AddExpense /></ProtectedRoute>} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
