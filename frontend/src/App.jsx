import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import DeveloperDashboard from './pages/DeveloperDashboard';
import AppDetails from './pages/AppDetails';
import Recommendations from './pages/Recommendations';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <Routes>
          {/* Auth routes — no navbar */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          {/* App routes — with navbar */}
          <Route path="/*" element={
            <>
              <Navbar />
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/apps" element={<Home />} />
                  <Route path="/apps/:id" element={<AppDetails />} />
                  <Route path="/recommendations" element={
                    <ProtectedRoute>
                      <Recommendations />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin" element={
                    <ProtectedRoute roleRequired="ROLE_ADMIN">
                      <AdminDashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="/developer" element={
                    <ProtectedRoute roleRequired="ROLE_DEVELOPER">
                      <DeveloperDashboard />
                    </ProtectedRoute>
                  } />
                </Routes>
              </motion.div>
            </>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
