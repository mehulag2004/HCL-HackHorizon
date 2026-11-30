import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CustomerLayout from './layouts/CustomerLayout';
import CustomerDashboard from './pages/CustomerDashboard';
import NewApplicationPage from './pages/NewApplicationPage';
import ApplicationStatusPage from './pages/ApplicationStatusPage';
import ReviewerLayout from './layouts/ReviewerLayout';
import ReviewerDashboard from './pages/ReviewerDashboard';
import ReviewerDetailPage from './pages/ReviewerDetailPage';
import AnalyticsPage from './pages/AnalyticsPage';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Customer Protected Workspace */}
      <Route path="/customer" element={<CustomerLayout />}>
        <Route index element={<Navigate to="/customer/dashboard" replace />} />
        <Route path="dashboard" element={<CustomerDashboard />} />
        <Route path="applications" element={<CustomerDashboard />} />
        <Route path="applications/new" element={<NewApplicationPage />} />
        <Route path="applications/:id" element={<ApplicationStatusPage />} />
      </Route>

      {/* Reviewer / Admin Compliance Workspace */}
      <Route path="/reviewer" element={<ReviewerLayout />}>
        <Route index element={<Navigate to="/reviewer/dashboard" replace />} />
        <Route path="dashboard" element={<ReviewerDashboard />} />
        <Route path="applications" element={<ReviewerDashboard />} />
        <Route path="applications/:id" element={<ReviewerDetailPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
