import React, { useState } from 'react';
import '../styles/ExportOrders.css';

function ExportOrders() {
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    startDate: '',
    endDate: ''
  });
  const [loading, setLoading] = useState(false);

  const handleExport = async (format) => {
    try {
      setLoading(true);
      
      // Строим URL с параметрами фильтра
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.type) params.append('type', filters.type);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      
      const url = `http://localhost:5000/api/export/${format}?${params.toString()}`;
      
      // Скачиваем файл
      const response = await fetch(url);
      const blob = await response.blob();
      
      // Создаём ссылку для скачивания
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `orders_${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : 'pdf'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      
      alert(`✅ Файл успешно скачан!`);
      setLoading(false);
    } catch (err) {
      console.error('❌ Ошибка экспорта:', err);
      alert('❌ Ошибка при экспорте файла');
      setLoading(false);
    }
  };

  return (
    <div className="export-orders">
      <h3>📥 Экспорт заявок</h3>
      
      <div className="export-filters">
        <div className="filter-group">
          <label>Статус:</label>
          <select
            value={filters.status}
            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
          >
            <option value="">Все статусы</option>
            <option value="новая">Новая</option>
            <option value="в процессе">В процессе</option>
            <option value="завершена">Завершена</option>
          </select>
        </div>
        
        <div className="filter-group">
          <label>Тип заявки:</label>
          <select
            value={filters.type}
            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
          >
            <option value="">Все типы</option>
            <option value="покупка">Покупка авто</option>
            <option value="услуга">Услуга</option>
            <option value="обратная связь">Обратная связь</option>
          </select>
        </div>
        
        <div className="filter-group">
          <label>От даты:</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
          />
        </div>
        
        <div className="filter-group">
          <label>До даты:</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
          />
        </div>
      </div>
      
      <div className="export-buttons">
        <button
          className="btn btn-excel"
          onClick={() => handleExport('excel')}
          disabled={loading}
        >
          📊 Скачать Excel
        </button>
        <button
          className="btn btn-pdf"
          onClick={() => handleExport('pdf')}
          disabled={loading}
        >
          📄 Скачать PDF
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => setFilters({
            status: '',
            type: '',
            startDate: '',
            endDate: ''
          })}
          disabled={loading}
        >
          Очистить фильтры
        </button>
      </div>
      
      {loading && <div className="export-loading">⏳ Подготовка файла...</div>}
    </div>
  );
}

export default ExportOrders;