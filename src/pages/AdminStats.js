import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import '../styles/AdminStats.css';

function AdminStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    // Обновляем каждые 30 секунд
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
  try {
    const token = localStorage.getItem('adminToken');
    
    if (!token) {
      console.warn('⚠️ Токен не найден');
      return;
    }
    
    const response = await api.get('/stats', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('✅ Статистика получена:', response.data);
    setStats(response.data);
    setLoading(false);
  } catch (err) {
    console.error('❌ Ошибка загрузки статистики:', err);
    setLoading(false);
  }
};


  if (loading) return <div className="loading">Загрузка...</div>;
  if (!stats) return <div className="error">Ошибка загрузки</div>;

  return (
    <div className="admin-stats">
      <h2>📊 Статистика</h2>
      
      {/* Основные показатели */}
      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-number">{stats.summary.totalOrders}</div>
          <div className="stat-label">Всего заявок</div>
        </div>
        <div className="stat-box new">
          <div className="stat-number">{stats.summary.newOrders}</div>
          <div className="stat-label">Новых заявок</div>
        </div>
        <div className="stat-box completed">
          <div className="stat-number">{stats.summary.completedOrders}</div>
          <div className="stat-label">Завершено</div>
        </div>
        <div className="stat-box">
          <div className="stat-number">{stats.summary.totalCars}</div>
          <div className="stat-label">Автомобилей</div>
        </div>
        <div className="stat-box">
          <div className="stat-number">{stats.summary.totalServices}</div>
          <div className="stat-label">Услуг</div>
        </div>
      </div>
      
      {/* Заявки по типам */}
      <div className="stats-section">
        <h3>📋 Заявки по типам</h3>
        <div className="chart-container">
          {stats.ordersByType.map(item => (
            <div key={item.type} className="chart-bar">
              <div className="bar-label">{item.type}</div>
              <div className="bar-wrapper">
                <div 
                  className="bar-fill" 
                  style={{
                    width: `${(item.count / Math.max(...stats.ordersByType.map(x => x.count))) * 100}%`
                  }}
                >
                  {item.count}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Заявки по статусам */}
      <div className="stats-section">
        <h3>🎯 Заявки по статусам</h3>
        <div className="status-chart">
          {stats.ordersByStatus.map(item => (
            <div key={item.status} className={`status-item status-${item.status}`}>
              <span className="status-name">{item.status}</span>
              <span className="status-count">{item.count}</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Популярные автомобили */}
      <div className="stats-section">
        <h3>🚗 Топ автомобили по заявкам</h3>
        <div className="top-list">
          {stats.popularCars.map((car, idx) => (
            <div key={car.id} className="top-item">
              <span className="rank">#{idx + 1}</span>
              <span className="name">{car.brand} {car.model}</span>
              <span className="count">{car.order_count} заявок</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Популярные услуги */}
      <div className="stats-section">
        <h3>🔧 Топ услуги по заявкам</h3>
        <div className="top-list">
          {stats.popularServices.map((service, idx) => (
            <div key={service.id} className="top-item">
              <span className="rank">#{idx + 1}</span>
              <span className="name">{service.name}</span>
              <span className="count">{service.order_count} заявок</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* График заявок по датам */}
      <div className="stats-section">
        <h3>📈 Заявки за последние 30 дней</h3>
        <div className="date-chart">
          {stats.ordersByDate.map(item => (
            <div key={item.date} className="date-bar">
              <div className="date-label">{new Date(item.date).toLocaleDateString('ru-RU', { month: 'short', day: 'numeric' })}</div>
              <div className="bar-wrapper">
                <div 
                  className="bar-fill" 
                  style={{
                    height: `${Math.max(item.count * 20, 20)}px`
                  }}
                  title={`${item.count} заявок`}
                ></div>
              </div>
              <div className="count-label">{item.count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AdminStats;