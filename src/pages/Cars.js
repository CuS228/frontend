import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { carService } from '../services/api';
import '../styles/Cars.css';

function Cars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    minPrice: '',
    maxPrice: '',
    year: '',
    transmission: '',
    engineType: '',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      const response = await carService.getAll();
      console.log('🚗 Загруженные машины в каталоге:', response.data);
      setCars(response.data);
      setLoading(false);
    } catch (err) {
      console.error('❌ Ошибка загрузки машин:', err);
      setLoading(false);
    }
  };

  const filteredCars = cars.filter(car => {
    const searchTerm = filters.search.toLowerCase();
    const matchesSearch = 
      car.brand.toLowerCase().includes(searchTerm) ||
      car.model.toLowerCase().includes(searchTerm);
    
    const matchesPrice = 
      (!filters.minPrice || car.price >= parseInt(filters.minPrice)) &&
      (!filters.maxPrice || car.price <= parseInt(filters.maxPrice));
    
    const matchesYear = !filters.year || car.year === parseInt(filters.year);
    const matchesTransmission = !filters.transmission || car.transmission === filters.transmission;
    const matchesEngineType = !filters.engineType || car.engine_type === filters.engineType;

    return matchesSearch && matchesPrice && matchesYear && matchesTransmission && matchesEngineType;
  });

  if (loading) return <div className="loading">⏳ Загрузка...</div>;

  return (
    <div className="cars-page">
      <div className="page-header">
        <h1>🚗 Каталог автомобилей</h1>
        <p>Найдите свой идеальный автомобиль</p>
      </div>

      <div className="container">
        {/* Фильтры */}
        <div className="filters-section">
          <h3>🔍 Фильтры</h3>
          <div className="filters-grid">
            <input
              type="text"
              placeholder="Поиск по марке/модели..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="filter-input"
            />
            <input
              type="number"
              placeholder="Мин. цена"
              value={filters.minPrice}
              onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
              className="filter-input"
            />
            <input
              type="number"
              placeholder="Макс. цена"
              value={filters.maxPrice}
              onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
              className="filter-input"
            />
            <input
              type="number"
              placeholder="Год"
              value={filters.year}
              onChange={(e) => setFilters(prev => ({ ...prev, year: e.target.value }))}
              className="filter-input"
            />
            <select
              value={filters.transmission}
              onChange={(e) => setFilters(prev => ({ ...prev, transmission: e.target.value }))}
              className="filter-input"
            >
              <option value="">Все коробки</option>
              <option value="МКПП">МКПП</option>
              <option value="АКПП">АКПП</option>
              <option value="CVT">CVT</option>
              <option value="Робот">Робот</option>
            </select>
            <select
              value={filters.engineType}
              onChange={(e) => setFilters(prev => ({ ...prev, engineType: e.target.value }))}
              className="filter-input"
            >
              <option value="">Все двигатели</option>
              <option value="бензин">Бензин</option>
              <option value="дизель">Дизель</option>
              <option value="гибрид">Гибрид</option>
              <option value="электро">Электро</option>
            </select>
            <button
              className="btn btn-secondary"
              onClick={() => setFilters({
                search: '',
                minPrice: '',
                maxPrice: '',
                year: '',
                transmission: '',
                engineType: '',
              })}
            >
              Очистить фильтры
            </button>
          </div>
          <p className="filter-results">Найдено: {filteredCars.length} автомобилей</p>
        </div>

        {/* Список автомобилей */}
        {filteredCars.length === 0 ? (
          <div className="no-cars">
            <p>😞 Автомобили не найдены</p>
            <p>Попробуйте изменить фильтры</p>
          </div>
        ) : (
          <div className="cars-grid">
            {filteredCars.map(car => {
  // 📸 Получаем фото
  const photoUrl = car.photos && car.photos.length > 0 
    ? `http://localhost:5000${car.photos[0]}`
    : (car.main_photo ? `http://localhost:5000${car.main_photo}` : null);
  
  console.log(`🖼️ Машина ${car.brand} ${car.model}: фото = ${photoUrl}`);
  return (
                <div key={car.id} className="car-card">
                  <div className="car-photo">
                    {photoUrl ? (
                      <img 
                        src={photoUrl}
                        alt={`${car.brand} ${car.model}`}
                        onError={(e) => {
                          console.error('❌ Ошибка загрузки фото:', photoUrl);
                          e.target.style.display = 'none';
                          e.target.nextElementSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className="no-photo" style={{ display: photoUrl ? 'none' : 'flex' }}>
                      📷
                    </div>
                    {car.discount > 0 && (
                      <div className="discount-badge">-{car.discount}%</div>
                    )}
                  </div>
                  <div className="car-info">
                    <h3>{car.brand} {car.model}</h3>
                    <p className="year">{car.year} год | {car.mileage.toLocaleString()} км</p>
                    <div className="specs-mini">
                      <span>🔧 {car.transmission}</span>
                      <span>⛽ {car.engine_type}</span>
                      <span>💪 {car.engine_power} л.с.</span>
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
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Cars;
