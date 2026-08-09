import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { serviceService, orderService } from '../services/api';
import '../styles/ServiceDetail.css';

function ServiceDetail() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [formData, setFormData] = useState({
    type: 'услуга',
    name: '',
    phone: '',
    email: '',
    message: '',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    fetchService();
  }, [id]);

  const fetchService = async () => {
    try {
      const response = await serviceService.getById(id);
      const serviceData = response.data || response;
      setService(serviceData);
      setLoading(false);
    } catch (error) {
      console.error('Ошибка загрузки:', error);
      setLoading(false);
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      await orderService.create({
        type: 'услуга',
        service_id: id,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        message: `Интересует услуга: ${service.name}\n\n${formData.message}`,
      });
      
      alert('✅ Спасибо за заявку! Мы свяжемся с вами в ближайшее время.');
      setFormData({ name: '', phone: '', email: '', message: '' });
      setShowForm(false);
    } catch (error) {
      alert('❌ Ошибка при отправке заявки');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">⏳ Загрузка...</div>;
  if (!service) return <div className="error">❌ Услуга не найдена</div>;

  const photos = service.photos && Array.isArray(service.photos) ? service.photos : [];
  const options = service.options && Array.isArray(service.options) ? service.options : [];
  const currentPhoto = photos.length > 0 ? photos[currentPhotoIndex] : null;

  const handlePrevPhoto = () => {
    setCurrentPhotoIndex(prev => prev === 0 ? photos.length - 1 : prev - 1);
  };

  const handleNextPhoto = () => {
    setCurrentPhotoIndex(prev => prev === photos.length - 1 ? 0 : prev + 1);
  };

  return (
    <div className="service-detail">
      <div className="service-detail-container">
        {/* Галерея */}
        <div className="gallery-section">
          {photos.length > 0 ? (
            <>
              <div className="main-photo">
                <img 
                  src={`http://localhost:5000${currentPhoto}`}
                  alt={service.name}
                />
                {photos.length > 1 && (
                  <>
                    <button className="nav-btn prev" onClick={handlePrevPhoto}>❮</button>
                    <button className="nav-btn next" onClick={handleNextPhoto}>❯</button>
                  </>
                )}
              </div>
              {photos.length > 1 && (
                <div className="thumbnails">
                  {photos.map((photo, index) => (
                    <img
                      key={index}
                      src={`http://localhost:5000${photo}`}
                      alt={`Фото ${index + 1}`}
                      className={`thumbnail ${index === currentPhotoIndex ? 'active' : ''}`}
                      onClick={() => setCurrentPhotoIndex(index)}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="no-photo-large">🔧 Нет фото</div>
          )}
        </div>

        {/* Информация */}
        <div className="info-section">
          <h1>{service.name}</h1>
          <p className="category">📂 {service.category}</p>

          <div className="specs-grid">
            <div className="spec-item">
              <span className="spec-label">Стоимость</span>
              <span className="spec-value">{service.price.toLocaleString()} ₽</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Время выполнения</span>
              <span className="spec-value">⏱️ {service.duration}</span>
            </div>
          </div>

          <div className="description-section">
            <h3>Описание</h3>
            <p>{service.description}</p>
          </div>

          {options.length > 0 && (
            <div className="options-section">
              <h3>📋 Дополнительные опции</h3>
              <ul className="options-list">
                {options.map((option, idx) => (
                  <li key={idx}>
                    <span>{option.name}</span>
                    <span className="option-price">
                      +{option.price.toLocaleString()} ₽
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            className="btn btn-large btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            📞 {showForm ? 'Скрыть форму' : 'Заказать услугу'}
          </button>
        </div>
      </div>

      {/* Форма заявки */}
      {showForm && (
        <div className="order-form-container">
          <form className="order-form" onSubmit={handleSubmitOrder}>
            <h3>Оставить заявку</h3>

            <div className="form-group">
              <label>Ваше имя *</label>
              <input
                type="text"
                placeholder="Введите ваше имя"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Телефон *</label>
              <input
                type="tel"
                placeholder="+7 (999) 123-45-67"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="example@mail.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Сообщение</label>
              <textarea
                placeholder="Расскажите о ваших пожеланиях"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows="4"
              ></textarea>
            </div>

            <button
              type="submit"
              className="btn btn-success"
              disabled={submitting}
            >
              {submitting ? '⏳ Отправка...' : '✅ Отправить заявку'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default ServiceDetail;
