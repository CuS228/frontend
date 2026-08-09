import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import ExportOrders from '../components/ExportOrders';
import '../styles/AdminOrders.css';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data || []);
      setLoading(false);
    } catch (err) {
      console.error('❌ Ошибка загрузки заявок:', err);
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}`, { status: newStatus });
      fetchOrders();
      alert('✅ Статус обновлен');
    } catch (err) {
      console.error('❌ Ошибка обновления:', err);
      alert('❌ Ошибка при обновлении статуса');
    }
  };

  if (loading) return <div className="loading">⏳ Загрузка...</div>;

  return (
    <div className="admin-orders">
      <h2>📋 Управление заявками</h2>
      
      {/* КОМПОНЕНТ ЭКСПОРТА */}
      <ExportOrders />

      {orders.length === 0 ? (
        <div className="no-orders">
          <p>Заявок нет</p>
        </div>
      ) : (
        <div className="orders-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Тип</th>
                <th>Имя</th>
                <th>Телефон</th>
                <th>Email</th>
                <th>Статус</th>
                <th>Дата</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>
                    <span className="badge badge-type">
                      {order.type === 'покупка авто' && '🚗'}
                      {order.type === 'услуга' && '🔧'}
                      {order.type === 'обратная связь' && '💬'}
                      {' ' + order.type}
                    </span>
                  </td>
                  <td>{order.name}</td>
                  <td>
                    <a href={`tel:${order.phone}`}>{order.phone}</a>
                  </td>
                  <td>
                    {order.email ? (
                      <a href={`mailto:${order.email}`}>{order.email}</a>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className={`status-select status-${order.status}`}
                    >
                      <option value="новая">Новая</option>
                      <option value="в процессе">В процессе</option>
                      <option value="завершена">Завершена</option>
                    </select>
                  </td>
                  <td>
                    {new Date(order.created_at).toLocaleString('ru-RU')}
                  </td>
                  <td>
                    <button
                      className="btn btn-small btn-view"
                      onClick={() => setSelectedOrder(order)}
                    >
                      Просмотр
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* МОДАЛЬНОЕ ОКНО ПРОСМОТРА ЗАЯВКИ */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2> Заявка #{selectedOrder.id}</h2>
              <button 
                className="modal-close"
                onClick={() => setSelectedOrder(null)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="info-grid">
                <div className="info-item">
                  <label>Тип заявки:</label>
                  <p>{selectedOrder.type}</p>
                </div>
                <div className="info-item">
                  <label>Статус:</label>
                  <p className={`status-badge status-${selectedOrder.status}`}>
                    {selectedOrder.status}
                  </p>
                </div>
                <div className="info-item">
                  <label>Имя:</label>
                  <p>{selectedOrder.name}</p>
                </div>
                <div className="info-item">
                  <label>Телефон:</label>
                  <p>
                    <a href={`tel:${selectedOrder.phone}`}>
                      {selectedOrder.phone}
                    </a>
                  </p>
                </div>
                <div className="info-item">
                  <label>Email:</label>
                  <p>
                    {selectedOrder.email ? (
                      <a href={`mailto:${selectedOrder.email}`}>
                        {selectedOrder.email}
                      </a>
                    ) : (
                      '—'
                    )}
                  </p>
                </div>
                <div className="info-item">
                  <label>Дата:</label>
                  <p>{new Date(selectedOrder.created_at).toLocaleString('ru-RU')}</p>
                </div>
              </div>

              {selectedOrder.message && (
                <div className="message-section">
                  <label>Сообщение:</label>
                  <div className="message-text">
                    {selectedOrder.message}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <select
                value={selectedOrder.status}
                onChange={(e) => {
                  updateOrderStatus(selectedOrder.id, e.target.value);
                  setSelectedOrder(null);
                }}
                className={`status-select status-${selectedOrder.status}`}
              >
                <option value="новая">Новая</option>
                <option value="в процессе">В процессе</option>
                <option value="завершена">Завершена</option>
              </select>
              <button 
                className="btn btn-secondary"
                onClick={() => setSelectedOrder(null)}
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;