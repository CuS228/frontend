import React, { useState, useEffect } from 'react';
import { api, serviceService } from '../services/api';
import '../styles/AdminServices.css';

function AdminServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    price: '',
    duration: '',
    options: []
  });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [existingPhotos, setExistingPhotos] = useState([]);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await serviceService.getAll();
      console.log('✅ Услуги загружены:', response.data);
      setServices(response.data);
      setLoading(false);
    } catch (err) {
      console.error('❌ Ошибка загрузки:', err);
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    console.log('📸 Выбрано файлов:', e.target.files.length);
    setSelectedFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('adminToken');
      const formDataToSend = new FormData();
      
      // 📝 Текстовые поля
      formDataToSend.append('name', formData.name);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('duration', formData.duration);
      formDataToSend.append('options', JSON.stringify([]));
      
      // 📸 Новые файлы (массив)
      selectedFiles.forEach(file => {
        formDataToSend.append('photos', file);
      });

      const url = editingId ? `/services/${editingId}` : '/services';

      const response = editingId 
        ? await api.put(url, formDataToSend, {
            headers: { 
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            }
          })
        : await api.post(url, formDataToSend, {
            headers: { 
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            }
          });

      alert(editingId ? '✅ Услуга обновлена' : '✅ Услуга создана');
      resetForm();
      fetchServices();
    } catch (err) {
      console.error('❌ Ошибка:', err.response?.data || err.message);
      alert('❌ Ошибка: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleEdit = (service) => {
    setFormData({
      name: service.name,
      category: service.category,
      description: service.description,
      price: service.price,
      duration: service.duration,
    });
    setExistingPhotos(service.photos || []);
    setSelectedFiles([]);
    setEditingId(service.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить услугу?')) return;
    
    try {
      const token = localStorage.getItem('adminToken');
      await api.delete(`/services/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('✅ Услуга удалена');
      fetchServices();
    } catch (err) {
      alert('❌ Ошибка: ' + err.message);
    }
  };

  const removeExistingPhoto = (photoPath) => {
    setExistingPhotos(prev => prev.filter(p => p !== photoPath));
  };

  const removeNewPhoto = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    setFormData({ name: '', category: '', description: '', price: '', duration: '' });
    setSelectedFiles([]);
    setExistingPhotos([]);
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) return <div className="loading">⏳ Загрузка...</div>;

  return (
    <div className="admin-services-page">
      <div className="section-header">
        <h2>🔧 Управление услугами</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Закрыть форму' : '+ Добавить услугу'}
        </button>
      </div>

      {/* 📝 ФОРМА */}
      {showForm && (
        <div className="form-box">
          <h3>{editingId ? '✏️ Редактировать услугу' : '✨ Новая услуга'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Название *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Например: Полировка кузова"
                required
              />
            </div>

            <div className="form-group">
              <label>Категория *</label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="Например: полировка"
                required
              />
            </div>

            <div className="form-group">
              <label>Описание *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Подробное описание услуги"
                rows="3"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Цена (₽) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="5000"
                  required
                />
              </div>

              <div className="form-group">
                <label>Время выполнения *</label>
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="4 часа"
                  required
                />
              </div>
            </div>

            {/* 📸 ЗАГРУЗКА ФОТО */}
            <div className="form-group">
              <label>📸 Загрузить фото (до 10 фото)</label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                className="file-input"
              />
              <p className="help-text">Выберите одно или несколько изображений</p>
            </div>

            {/* 🆕 СУЩЕСТВУЮЩИЕ ФОТО */}
            {existingPhotos.length > 0 && (
              <div className="files-preview">
                <p className="preview-title">📷 Текущие фото ({existingPhotos.length}):</p>
                <div className="photos-grid">
                  {existingPhotos.map((photo, idx) => (
                    <div key={idx} className="photo-preview-item">
                      <img 
                        src={`http://localhost:5000${photo}`} 
                        alt={`Фото ${idx + 1}`}
                      />
                      <button
                        type="button"
                        className="btn-remove-photo"
                        onClick={() => removeExistingPhoto(photo)}
                      >
                        ✕ Удалить
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PREVIEW ВЫБРАННЫХ ФОТО */}
            {selectedFiles.length > 0 && (
              <div className="files-preview">
                <p className="preview-title">✨ Новые фото ({selectedFiles.length}):</p>
                <div className="photos-grid">
                  {selectedFiles.map((file, idx) => (
                    <div key={idx} className="photo-preview-item">
                      <img 
                        src={URL.createObjectURL(file)} 
                        alt={`Фото ${idx + 1}`}
                      />
                      <button
                        type="button"
                        className="btn-remove-photo"
                        onClick={() => removeNewPhoto(idx)}
                      >
                        ✕ Удалить
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="form-buttons">
              <button type="submit" className="btn btn-save">
                {editingId ? '💾 Обновить' : '✅ Создать'}
              </button>
              <button 
                type="button" 
                className="btn btn-cancel"
                onClick={resetForm}
              >
                ✕ Отмена
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 📊 ТАБЛИЦА УСЛУГ */}
      <div className="services-table-box">
        <h3>Список услуг ({services.length})</h3>
        {services.length > 0 ? (
          <table className="services-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Название</th>
                <th>Категория</th>
                <th>Цена</th>
                <th>Время</th>
                <th>Фото</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {services.map(service => (
                <tr key={service.id}>
                  <td>#{service.id}</td>
                  <td><strong>{service.name}</strong></td>
                  <td>{service.category}</td>
                  <td className="price">{service.price.toLocaleString()} ₽</td>
                  <td>{service.duration}</td>
                  <td className="photo-count">
                    {service.photos?.length || 0} 📸
                  </td>
                  <td className="actions">
                    <button
                      className="btn btn-edit"
                      onClick={() => handleEdit(service)}
                      title="Редактировать"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn btn-delete"
                      onClick={() => handleDelete(service.id)}
                      title="Удалить"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="no-data">😞 Услуг не найдено</p>
        )}
      </div>
    </div>
  );
}

export default AdminServices;
