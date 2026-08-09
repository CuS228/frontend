import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { carService, serviceService } from '../services/api';
import '../styles/Home.css';

function Home() {
  const [topCars, setTopCars] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
  try {
    const carsRes = await carService.getAll();
    const carsData = carsRes.data || [];
    
    // Обрабатываем данные авто
    const processedCars = carsData.map(car => {
      // 📸 Приоритет: photos[0] > main_photo > null
      let photoUrl = null;
      
      if (car.photos && Array.isArray(car.photos) && car.photos.length > 0) {
        photoUrl = car.photos[0];
      } else if (car.main_photo) {
        photoUrl = car.main_photo;
      }
      
      console.log(`🖼️ ${car.brand} ${car.model}: фото = ${photoUrl}`);
      
      return { ...car, photoUrl };
    });
    
    const topCars = processedCars.slice(0, 4);
    setTopCars(topCars);

    const servicesRes = await serviceService.getAll();
    setServices(servicesRes.data.slice(0, 3));
    setLoading(false);
  } catch (err) {
    console.error('❌ Ошибка загрузки:', err);
    setLoading(false);
  }
};


  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="home">
      {/* Герой секция */}
      <section className="hero">
        <div className="hero-content">
          <h1>Добро пожаловать в AutoX</h1>
          <p>Лучший выбор автомобилей в Краснодаре</p>
          <Link to="/cars" className="btn btn-primary btn-large">
            Смотреть каталог
          </Link>
        </div>
      </section>

      {/* Топ предложения */}
      <section className="top-offers">
        <div className="container">
          <h2>Топ предложения</h2>
          {topCars.length === 0 ? (
            <p className="no-cars">Автомобили не найдены</p>
          ) : (
            <div className="cars-grid">
              {topCars.map(car => (
                <div key={car.id} className="car-card">
                  {/* Фото */}
                  <div className="car-photo">
                    {car.photoUrl ? (
                      <img
                        src={`http://localhost:5000${car.photoUrl}`}
                        alt={`${car.brand} ${car.model}`}
                        onError={(e) => {
                          console.error('❌ Ошибка загрузки фото:', car.photoUrl);
                          e.target.style.display = 'none';
                          e.target.parentElement.querySelector('.no-photo').style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className="no-photo" style={{ display: car.photoUrl ? 'none' : 'flex' }}>
                      📷
                    </div>
                    {car.discount > 0 && (
                      <div className="discount-badge">-{car.discount}%</div>
                    )}
                  </div>

                  {/* Информация */}
                  <div className="car-info">
                    <h3>{car.brand} {car.model}</h3>
                    <p className="year">{car.year} год</p>
                    <div className="specs-mini">
                      <span>🔧 {car.transmission}</span>
                      <span>⛽ {car.engine_type}</span>
                    </div>
                    <div className="price-section">
                      {car.discount > 0 ? (
                        <>
                          <span className="original-price">
                            {car.price.toLocaleString()} ₽
                          </span>
                          <span className="final-price">
                            {Math.round(car.price * (1 - car.discount / 100)).toLocaleString()} ₽
                          </span>
                        </>
                      ) : (
                        <span className="final-price">
                          {car.price.toLocaleString()} ₽
                        </span>
                      )}
                    </div>
                    <Link
                      to={`/car/${car.id}`}
                      className="btn btn-secondary"
                    >
                      Подробнее
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Услуги */}
      <section className="services">
        <div className="container">
          <h2>Наши услуги</h2>
          {services.length === 0 ? (
            <p className="no-services">Услуги не найдены</p>
          ) : (
            <div className="services-grid">
              {services.map(service => (
                <div key={service.id} className="service-card">
                  {service.photos && service.photos.length > 0 ? (
  <div className="service-photo">
    <img
      src={`http://localhost:5000${service.photos[0]}`}
      alt={service.name}
    />
  </div>
) : (
  <div className="service-photo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f0f0' }}>
    🔧
  </div>
)}
                  <h3>{service.name}</h3>
                  <p className="category">{service.category}</p>
                  <p className="description">{service.description}</p>
                  <div className="service-footer">
                    <span className="price">{service.price.toLocaleString()} ₽</span>
                    <span className="duration">⏱️ {service.duration}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Home;