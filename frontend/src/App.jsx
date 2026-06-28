import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import Footer from './components/Footer/Footer';
import Header from './components/Header/Header';
import Confirmation from './pages/auth/Confirmation';
import AdminDashboard from "./components/admin/AdminDashboard";
import CarDetails from "./pages/CarDetails";
import AlertBanner from "./components/AlertBanner";
import Profile from "./pages/Profile";

// Импортираме нашия почистен CSS файл
import './App.css';

// Страници
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import MyVehicles from './pages/MyVehicles';
import ServiceRecords from './pages/ServiceRecords';

import carRentalLogo from './assets/img/logo/logo.png';
import AdminCarsDashboard from './components/admin/AdminCarsDashboard';

function App() {
  const [notification, setNotification] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  const [loading, setLoading] = useState(true);
  const [isSticky, setIsSticky] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (token) {
      try {
        // Декодираме средната част на токена (payload)
        const payload = JSON.parse(atob(token.split('.')[1]));

        // Времето в токена е в секунди, а Date.now() е в милисекунди, затова умножаваме по 1000
        const isExpired = payload.exp * 1000 < Date.now();

        if (isExpired) {
          console.log("Токенът е изтекъл. Автоматично отписване...");
          handleLogout();
        }
      } catch (error) {
        console.error("Невалиден формат на токена", error);
        handleLogout(); // Ако токенът е повреден, пак го трием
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

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    window.location.href = '/login';
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <Router>
      <AlertBanner />
      {/* ===== PRELOADER ===== */}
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
        {/* ===== ГЛОБАЛНА ЛЕНТА ЗА НОТИФИКАЦИИ (Чист клас) ===== */}
        {notification && (
          <div className="global-notification">
            🔔 {notification.title}: {notification.message}
          </div>
        )}

        {/* ===== СВЕТЪЛ ХЕДЪР ===== */}
        <Header
          token={token}
          handleLogout={handleLogout}
          isSticky={isSticky}
          isMenuOpen={isMenuOpen}
          setIsMenuOpen={setIsMenuOpen}
          closeMenu={closeMenu}
        />

        {/* ===== МАРШРУТИ / СЪДЪРЖАНИЕ (Чист клас) ===== */}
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
          </Routes>
        </div>
      </div>
      <Footer />
    </Router>
  );
}

export default App;