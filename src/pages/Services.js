import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { serviceService } from '../services/api';
import '../styles/Services.css';

function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await serviceService.getAll();
      
      const servicesData = response.data || response;
      const servicesArray = Array.isArray(servicesData) ? servicesData : [];
      
      setServices(servicesArray);
      setLoading(false);
    } catch (error) {
      console.error('Ошибка загрузки услуг:', error);
      setServices([]);
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">⏳ Загрузка...</div>;

  return (
    <div className="services-page">
      <div className="page-header">
        <h1>🔧 Наши услуги</h1>
        <p>Профессиональное обслуживание вашего автомобиля</p>
      </div>

      <div className="container">
        {services.length > 0 ? (
          <div className="services-grid">
            {services.map(service => {
              const photos = service.photos && Array.isArray(service.photos) ? service.photos : [];
              const mainPhoto = photos.length > 0 ? photos[0] : null;
              
              return (
                <div key={service.id} className="service-card">
                  <div className="service-photo">
                    {mainPhoto ? (
                      <img 
                        src={`http://localhost:5000${mainPhoto}`}
                        alt={service.name}
                      />
                    ) : (
                      <div className="no-photo">🔧</div>
                    )}
                  </div>
                  
                  <div className="service-info">
                    <h3>{service.name}</h3>
                    <p className="category">📂 {service.category}</p>
                    <p className="description">{service.description}</p>
                    
                    <div className="service-details">
                      <span className="price">💰 {service.price.toLocaleString()} ₽</span>
                      <span className="duration">⏱️ {service.duration}</span>
                    </div>
                    
                    <Link 
                      to={`/service/${service.id}`} 
                      className="btn btn-secondary"
                    >
                      Подробнее
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="no-services">
            <p>😞 Услуги не найдены</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Services;
