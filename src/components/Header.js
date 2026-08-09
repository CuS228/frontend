import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/Header.css';
function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Проверяем, есть ли токен админа
    const token = localStorage.getItem('adminToken');
    setIsAdmin(!!token);
  }, [location]); // Проверяем при каждом изменении маршрута

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <header className="header">
      <div className="header-container">
        {/*Логотип */}
        <Link to="/" className="logo" onClick={closeMenu}>
          AutoX
        </Link>
        {/* Кнопка меню (мобильная версия) */}
        <button 
          className="menu-toggle"
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? '✕' : '☰'}
        </button>
        {/*Навигация */}
        <nav className={`nav ${isMenuOpen ? 'open' : ''}`}>
          <Link 
            to="/" 
            className={`nav-link ${isActive('/')}`}
            onClick={closeMenu}
          >
            Главная
          </Link>
          <Link 
            to="/cars" 
            className={`nav-link ${isActive('/cars')}`}
            onClick={closeMenu}
          >
            Каталог
          </Link>
          <Link 
            to="/services" 
            className={`nav-link ${isActive('/services')}`}
            onClick={closeMenu}
          >
            Услуги
          </Link>
          <Link 
  to="/comparison" 
  className={`nav-link ${isActive('/comparison')}`}
  onClick={closeMenu}
>
  ⚖️ Сравнение
</Link>
          <Link 
            to="/contacts" 
            className={`nav-link ${isActive('/contacts')}`}
            onClick={closeMenu}
          >
            Контакты
          </Link>
          
          {/* КНОПКА АДМИНА - видна только если вошли */}
          {isAdmin ? (
            <Link 
              to="/admin/dashboard" 
              className={`nav-link admin-link ${isActive('/admin/dashboard')}`}
              onClick={closeMenu}
            >
              🔐 Админ
            </Link>
          ) : (
            <Link 
              to="/admin/login" 
              className={`nav-link admin-link ${isActive('/admin/login')}`}
              onClick={closeMenu}
            >
              🔐 Админ
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
export default Header;