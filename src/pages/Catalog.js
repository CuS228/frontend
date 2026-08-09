import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { carService } from '../services/api';
import '../styles/Catalog.css';

function Catalog() {
  const [cars, setCars] = useState([]);
  const [allCars, setAllCars] = useState([]);
  const [brands, setBrands] = useState([]);
  const [filters, setFilters] = useState({
    brand: '',
    minPrice: '',
    maxPrice: '',
    engine: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllCars();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, allCars]);

  const fetchAllCars = async () => {
    try {
      setLoading(true);
      const response = await carService.getAll();
      const carsData = response.data || response;
      setAllCars(carsData);

      // ✅ Извлекаем уникальные марки
      const uniqueBrands = [...new Set(carsData.map(car => car.brand))].sort();
      setBrands(uniqueBrands);

      setLoading(false);
    } catch (error) {
      console.error('Ошибка загрузки:', error);
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...allCars];

    if (filters.brand) {
      filtered = filtered.filter(car => car.brand === filters.brand);
    }

    if (filters.minPrice) {
      filtered = filtered.filter(car => car.price >= parseInt(filters.minPrice));
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(car => car.price <= parseInt(filters.maxPrice));
    }

    if (filters.engine) {
      filtered = filtered.filter(car => car.engine_type === filters.engine);
    }

    setCars(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="catalog">
      <h1>Каталог автомобилей</h1>

      <div className="filters">
        <select 
          name="brand" 
          value={filters.brand} 
          onChange={handleFilterChange}
        >
          <option value="">Все марки</option>
          {brands.map(brand => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>

        <input
          type="number"
          name="minPrice"
          placeholder="Цена от"
          value={filters.minPrice}
          onChange={handleFilterChange}
        />

        <input
          type="number"
          name="maxPrice"
          placeholder="Цена до"
          value={filters.maxPrice}
          onChange={handleFilterChange}
        />

        <select 
          name="engine" 
          value={filters.engine} 
          onChange={handleFilterChange}
        >
          <option value="">Все типы двигателя</option>
          <option value="бензин">Бензин</option>
          <option value="дизель">Дизель</option>
          <option value="электро">Электро</option>
        </select>
      </div>

      {loading ? (
        <p>Загрузка...</p>
      ) : cars.length > 0 ? (
        <div className="cars-grid">
          {cars.map(car => (
            <div key={car.id} className="car-card">
              <img
                src={car.photos && car.photos[0] ? car.photos[0] : '/placeholder.jpg'}
                alt={`${car.brand} ${car.model}`}
              />
              <div className="car-info">
                <h3>{car.brand} {car.model}</h3>
                <p className="specs">
                  {car.year} • {car.mileage} км • {car.engine_power} л.с.
                </p>
                <p className="price">{car.price.toLocaleString()} ₽</p>
                <Link to={`/car/${car.id}`} className="btn btn-primary">
                  Подробнее
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="no-results">Автомобили не найдены</p>
      )}
    </div>
  );
}

export default Catalog;
