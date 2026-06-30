import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import Footer from './components/Footer/Footer';
import Header from './components/Header/Header';
import Confirmation from './pages/auth/Confirmation';
import AdminDashboard from "./components/admin/AdminDashboard";
import CarDetails from "./pages/CarDetails";
import AlertBanner from "./components/AlertBanner";
import Profile from "./pages/Profile";
import NotFound from './pages/NotFound';

import './App.css';

import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import MyVehicles from './pages/MyVehicles';
import ServiceRecords from './pages/ServiceRecords';

import carRentalLogo from './assets/img/logo/logo.png';
import AdminCarsDashboard from './components/admin/AdminCarsDashboard';

// ====== Новият под-компонент, който живее ВЪТРЕ в <Router> ======
function AppContent() {
  const navigate = useNavigate(); // работи само вътре в Router контекст

  const [notification, setNotification] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  const [loading, setLoading] = useState(true);
  const [isSticky, setIsSticky] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    navigate('/login'); // ← плавна SPA навигация, БЕЗ reload
  };

  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const isExpired = payload.exp * 1000 < Date.now();

        if (isExpired) {
          console.log("Токенът е изтекъл. Автоматично отписване...");
          handleLogout();
        }
      } catch (error) {
        console.error("Невалиден формат на токена", error);
        handleLogout();
      }
    }

    const loaderTimer = setTimeout(() => setLoading(false), 500);

    const socket = io('http://localhost:5000');
    socket.on('document-expiry-alert', (data) => {
      setNotification(data);
      setTimeout(() => setNotification(null), 8000);
    });

    const handleScroll = () => {
      if (window.scrollY > 30) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };
    window.addEventListener('scroll', handleScroll);

    return () => {
      clearTimeout(loaderTimer);
      socket.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [token]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      <AlertBanner />
      {loading && (
        <div className="preloader">
          <div className="loader">
            <div className="spinner">
              <div className="spinner-container">
                <div className="spinner-rotator">
                  <div className="spinner-left"><div className="spinner-circle"></div></div>
                  <div className="spinner-right"><div className="spinner-circle"></div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div>
        {notification && (
          <div className="global-notification">
            🔔 {notification.title}: {notification.message}
          </div>
        )}

        <Header
          token={token}
          handleLogout={handleLogout}
          isSticky={isSticky}
          isMenuOpen={isMenuOpen}
          setIsMenuOpen={setIsMenuOpen}
          closeMenu={closeMenu}
        />

        <div className="main-content-wrapper">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login setToken={setToken} />} />
            <Route path="/vehicles" element={<MyVehicles />} />
            <Route path="/vehicles/:id/service" element={<ServiceRecords />} />
            <Route path="/register" element={<Register />} />
            <Route path="/confirmation" element={<Confirmation />} />
            <Route path="/admin/users" element={<AdminDashboard />} />
            <Route path="/admin/cars" element={<AdminCarsDashboard />} />
            <Route path="/vehicles/:id" element={<CarDetails />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>
      <Footer />
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;