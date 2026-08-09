import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { api } from '../services/api';
import AdminCars from './AdminCars';
import AdminServices from './AdminServices';
import AdminOrders from './AdminOrders';
import AdminStats from './AdminStats';
import '../styles/AdminDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState({
    cars: 0,
    services: 0,
    orders: 0,
  });
  const [loading, setLoading] = useState(true);

  // Определяем текущую страницу по URL
  const currentPage = location.pathname.split('/admin/')[1] || 'dashboard';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
  try {
    const token = localStorage.getItem('adminToken');
    
    if (!token) {
      console.warn('⚠️ Токен не найден, перенаправляем на логин');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('admin');
      navigate('/admin/login');
      return;
    }
    
    console.log('🔑 Используем токен:', token.substring(0, 20) + '...');
    
    // Получаем текущего админа
    const adminRes = await api.get('/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    setAdmin(adminRes.data);
    console.log('✅ Админ загружен:', adminRes.data);

    // Получаем статистику
    const carsRes = await api.get('/cars');
    const servicesRes = await api.get('/services');
    const ordersRes = await api.get('/orders');

    setStats({
      cars: carsRes.data.length,
      services: servicesRes.data.length,
      orders: ordersRes.data.length,
    });
    
    console.log('✅ Статистика загружена');

    setLoading(false);
  } catch (err) {
    console.error('❌ Ошибка загрузки:', err);
    
    // Если ошибка 401, токен истёк
    if (err.response?.status === 401) {
      console.warn('⚠️ Токен истёк или невалиден');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('admin');
      navigate('/admin/login');
    }
    
    setLoading(false);
  }
};

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    navigate('/admin/login');
  };

  if (loading) return <div className="loading">Загрузка...</div>;

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div className="header-content">
          <h1>📊 Админ панель AutoX</h1>
          <div className="admin-info">
            <span>👤 {admin?.username}</span>
            <button onClick={handleLogout} className="btn btn-logout">
              Выход
            </button>
          </div>
        </div>
      </header>

      <div className="admin-container">
        <nav className="admin-sidebar">
          <ul>
            <li>
              <Link 
                to="/admin/dashboard" 
                className={`nav-link ${currentPage === 'dashboard' ? 'active' : ''}`}
              >
                📊 Dashboard
              </Link>
            </li>
            <li>
              <Link 
                to="/admin/cars" 
                className={`nav-link ${currentPage === 'cars' ? 'active' : ''}`}
              >
                🚗 Автомобили
              </Link>
            </li>
            <li>
              <Link 
                to="/admin/services" 
                className={`nav-link ${currentPage === 'services' ? 'active' : ''}`}
              >
                🔧 Услуги
              </Link>
            </li>
            <li>
              <Link 
                to="/admin/orders" 
                className={`nav-link ${currentPage === 'orders' ? 'active' : ''}`}
              >
                📋 Заявки
              </Link>
            </li>
          </ul>
        </nav>

        <main className="admin-content">
          {/* DASHBOARD - показываем статистику */}
          {currentPage === 'dashboard' && (
            <>
              {/* Быстрые ссылки */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">🚗</div>
                  <div className="stat-info">
                    <h3>Автомобили</h3>
                    <p className="stat-number">{stats.cars}</p>
                    <Link to="/admin/cars" className="stat-link">
                      Управлять →
                    </Link>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🔧</div>
                  <div className="stat-info">
                    <h3>Услуги</h3>
                    <p className="stat-number">{stats.services}</p>
                    <Link to="/admin/services" className="stat-link">
                      Управлять →
                    </Link>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">📋</div>
                  <div className="stat-info">
                    <h3>Заявки</h3>
                    <p className="stat-number">{stats.orders}</p>
                    <Link to="/admin/orders" className="stat-link">
                      Просмотреть →
                    </Link>
                  </div>
                </div>
              </div>

              {/* Подробная статистика */}
              <AdminStats />

              {/* Приветственное сообщение */}
              <div className="welcome-section">
                <h2>Добро пожаловать в админ панель!</h2>
                <p>Используйте меню слева для управления контентом сайта.</p>
              </div>
            </>
          )}

          {/* АВТОМОБИЛИ */}
          {currentPage === 'cars' && <AdminCars />}

          {/* УСЛУГИ */}
          {currentPage === 'services' && <AdminServices />}

          {/* ЗАЯВКИ */}
          {currentPage === 'orders' && <AdminOrders />}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;