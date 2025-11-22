import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import '@/App.css';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import VideoCall from './pages/VideoCall';
import { Toaster } from 'sonner';

function App() {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={!user ? <LandingPage /> : <Navigate to={user.role === 'doctor' ? '/doctor-dashboard' : '/patient-dashboard'} />} />
          <Route path="/auth" element={!user ? <AuthPage setUser={setUser} /> : <Navigate to={user.role === 'doctor' ? '/doctor-dashboard' : '/patient-dashboard'} />} />
          <Route path="/patient-dashboard" element={user && user.role === 'patient' ? <PatientDashboard user={user} setUser={setUser} /> : <Navigate to="/" />} />
          <Route path="/doctor-dashboard" element={user && user.role === 'doctor' ? <DoctorDashboard user={user} setUser={setUser} /> : <Navigate to="/" />} />
          <Route path="/video-call/:appointmentId" element={user ? <VideoCall user={user} /> : <Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </>
  );
}

export default App;
