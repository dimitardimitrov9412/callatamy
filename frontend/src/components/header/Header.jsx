import React from 'react';
import { Link } from 'react-router-dom';
import carRentalLogo from '../../assets/img/logo/logo.png';
import "./Header.css";

const getRoleFromToken = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload).role;
  } catch (e) {
    return null;
  }
};

const getUserNameFromToken = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    const payload = JSON.parse(jsonPayload);
    return payload.name || payload.username || payload.email || '?'; // опитай различни полета
  } catch (e) {
    return '?';
  }
};

const Header = ({ token, handleLogout, isSticky, isMenuOpen, setIsMenuOpen, closeMenu }) => {
  const userRole = token ? getRoleFromToken(token) : null;
  const userName = token ? getUserNameFromToken(token) : '';
  const firstLetter = userName ? userName.charAt(0).toUpperCase() : '?';

  return (
    <header className={`navbar-area ${isSticky ? 'sticky' : ''}`}>
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-12">
            <nav className="navbar navbar-expand-lg">
              <Link className="navbar-brand" to="/" onClick={closeMenu}>
                <img src={carRentalLogo} alt="Car Diary" />
              </Link>

              <button
                className={`navbar-toggler ${isMenuOpen ? 'active' : ''}`}
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                <span className="toggler-icon"></span>
                <span className="toggler-icon"></span>
                <span className="toggler-icon"></span>
              </button>

              <div className={`collapse navbar-collapse sub-menu-bar ${isMenuOpen ? 'show' : ''}`}>
                <ul id="nav" className="navbar-nav ms-auto">
                  <li className="nav-item">
                    <Link className="page-scroll" to="/" onClick={closeMenu}>Начало</Link>
                  </li>
                  <li className="nav-item">
                    <a className="page-scroll" href="/#features" onClick={closeMenu}>Услуги</a>
                  </li>
                  <li className="nav-item">
                    <a className="page-scroll" href="/#testimonials" onClick={closeMenu}>Отзиви</a>
                  </li>

                  {token ? (
                    <>
                      {userRole === 'Admin' && (
                        <li className="nav-item">
                          <Link className="page-scroll" to="/admin/users" onClick={closeMenu}>Потребители</Link>
                        </li>
                      )}
                      {userRole === "Admin" ? (
                        <li className="nav-item">
                          <Link
                            className="page-scroll"
                            to="/admin/cars"
                            onClick={closeMenu}
                          >
                            Автомобили
                          </Link>
                        </li>
                      ) : (
                        <li className="nav-item">
                          <Link
                            className="page-scroll"
                            to="/vehicles"
                            onClick={closeMenu}
                          >
                            Моите автомобили
                          </Link>
                        </li>
                      )}


                      <li className="nav-item">
                        <button onClick={() => { handleLogout(); closeMenu(); }} className="main-btn btn-hover nav-btn">
                          Изход
                        </button>
                      </li>
                    </>
                  ) : (
                    <>
                      <li className="nav-item">
                        <Link className="page-scroll" to="/login" onClick={closeMenu}>Вход</Link>
                      </li>
                      <li className="nav-item">
                        <Link className="main-btn btn-hover nav-btn register-btn" to="/register" onClick={closeMenu}>
                          Регистрация
                        </Link>
                      </li>
                    </>
                  )}
                  {token && (
                    <li className="nav-item avatar-item">
                      <Link className='logo-link' to="/profile">
                        <div className="user-avatar logo-right" title={userName}>
                          {firstLetter}
                        </div>
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;