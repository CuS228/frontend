import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { carService } from '../services/api';
import '../styles/CarDetail.css';

function CarDetail() {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    fetchCar();
  }, [id]);

  const fetchCar = async () => {
    try {
      const response = await carService.getById(id);
      setCar(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Ошибка загрузки:', err);
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Загрузка...</div>;
  if (!car) return <div className="error">Автомобиль не найден</div>;

  // 📸 Фото: сначала photos[], потом main_photo
  const photos = Array.isArray(car.photos) && car.photos.length > 0
    ? car.photos
    : (car.main_photo ? [car.main_photo] : []);

  const currentPhoto = photos.length > 0 ? photos[currentPhotoIndex] : null;

  // Парсим комплектацию
  const equipmentList = typeof car.equipment === 'string'
    ? car.equipment.split(',').map(item => item.trim()).filter(item => item)
    : Array.isArray(car.equipment)
    ? car.equipment
    : [];

  const handlePrevPhoto = () => {
    setCurrentPhotoIndex(prev => prev === 0 ? photos.length - 1 : prev - 1);
  };

  const handleNextPhoto = () => {
    setCurrentPhotoIndex(prev => prev === photos.length - 1 ? 0 : prev + 1);
  };

  const handleOrderClick = () => {
    const name = prompt('👤 Введите ваше имя:');
    if (!name) return;

    const phone = prompt('📞 Введите ваш номер телефона:');
    if (!phone) return;

    const email = prompt('📧 Введите ваш email:');
    if (!email) return;

    console.log('📋 Заявка:', { name, phone, email, car: `${car.brand} ${car.model}` });

    alert(`✅ Спасибо за заявку, ${name}!\n\nМы свяжемся с вами в ближайшее время на номер ${phone}`);
  };

  return (
    <div className="car-detail">
      <div className="car-detail-container">
        {/* Галерея */}
        <div className="gallery-section">
          {photos.length > 0 ? (
            <>
              <div className="main-photo">
                <img
                  src={`http://localhost:5000${currentPhoto}`}
                  alt={`${car.brand} ${car.model}`}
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
            <div className="no-photo-large">📷 Нет фото</div>
          )}
        </div>

        {/* Информация */}
        <div className="info-section">
          <h1>{car.brand} {car.model}</h1>

          <div className="price-section">
            <div className="price">
              {car.discount > 0 && (
                <span className="original-price">{car.price.toLocaleString()} ₽</span>
              )}
              <span className="final-price">
                {Math.round(car.price * (1 - car.discount / 100)).toLocaleString()} ₽
              </span>
              {car.discount > 0 && (
                <span className="discount-badge">-{car.discount}%</span>
              )}
            </div>
          </div>

          <div className="specs-grid">
            <div className="spec-item">
              <span className="spec-label">Год выпуска</span>
              <span className="spec-value">{car.year}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Пробег</span>
              <span className="spec-value">{car.mileage.toLocaleString()} км</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Объём двигателя</span>
              <span className="spec-value">{car.engine_volume} л</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Тип двигателя</span>
              <span className="spec-value">{car.engine_type}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Мощность</span>
              <span className="spec-value">{car.engine_power} л.с.</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Коробка передач</span>
              <span className="spec-value">{car.transmission}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Привод</span>
              <span className="spec-value">{car.drive}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Цвет</span>
              <span className="spec-value">{car.color}</span>
            </div>
          </div>

          {equipmentList.length > 0 && (
            <div className="equipment-section">
              <h3>📦 Комплектация</h3>
              <ul className="equipment-list">
                {equipmentList.map((item, index) => (
                  <li key={index}>✓ {item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="vin-section">
            <p><strong>VIN:</strong> {car.vin}</p>
          </div>

          <button
            className="btn btn-large btn-primary"
            onClick={handleOrderClick}
          >
            📞 Оставить заявку
          </button>
        </div>
      </div>
    </div>
  );
}

export default CarDetail;
