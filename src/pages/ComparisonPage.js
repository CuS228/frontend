import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { carService } from '../services/api';
import '../styles/ComparisonPage.css';

function ComparisonPage() {
  const [selectedCars, setSelectedCars] = useState([]);
  const [allCars, setAllCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchCars();
    // Загружаем сохранённые машины из localStorage
    const saved = localStorage.getItem('comparisonCars');
    if (saved) {
      setSelectedCars(JSON.parse(saved));
    }
  }, []);

  const fetchCars = async () => {
    try {
      const response = await carService.getAll();
      setAllCars(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Ошибка загрузки:', err);
      setLoading(false);
    }
  };

  const addCarToComparison = (car) => {
    if (selectedCars.find(c => c.id === car.id)) {
      alert('⚠️ Эта машина уже добавлена');
      return;
    }
    if (selectedCars.length >= 4) {
      alert('⚠️ Максимум 4 машины для сравнения');
      return;
    }
    const updated = [...selectedCars, car];
    setSelectedCars(updated);
    localStorage.setItem('comparisonCars', JSON.stringify(updated));
  };

  const removeCarFromComparison = (carId) => {
    const updated = selectedCars.filter(c => c.id !== carId);
    setSelectedCars(updated);
    localStorage.setItem('comparisonCars', JSON.stringify(updated));
  };

  const clearComparison = () => {
    setSelectedCars([]);
    localStorage.removeItem('comparisonCars');
  };

  if (loading) return <div className="loading">⏳ Загрузка...</div>;

  return (
    <div className="comparison-page">
      <div className="page-header">
        <h1>⚖️ Сравнение автомобилей</h1>
        <p>Выберите до 4 машин для сравнения характеристик</p>
      </div>

      <div className="container">
        {/* Выбранные машины */}
        {selectedCars.length > 0 && (
          <div className="comparison-table-section">
            <div className="comparison-header">
              <h2>Сравнение ({selectedCars.length}/4)</h2>
              <button className="btn btn-secondary" onClick={clearComparison}>
                🗑️ Очистить
              </button>
            </div>

            <div className="comparison-table-wrapper">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Характеристика</th>
                    {selectedCars.map(car => {
                      // 📸 Получаем фото
                      const photoUrl = car.photos && car.photos.length > 0
                        ? car.photos[0]
                        : (car.main_photo || null);
                      
                      return (
                        <th key={car.id} className="car-column">
                          <div className="car-header">
                            {photoUrl && (
                              <img 
                                src={`http://localhost:5000${photoUrl}`} 
                                alt={`${car.brand} ${car.model}`}
                                className="comparison-photo"
                              />
                            )}
                            <div className="car-title">
                              <h3>{car.brand} {car.model}</h3>
                              <p>{car.year} год</p>
                            </div>
                            <button
                              className="btn btn-sm btn-delete"
                              onClick={() => removeCarFromComparison(car.id)}
                              title="Удалить из сравнения"
                            >
                              ✕
                            </button>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="spec-name">💰 Цена</td>
                    {selectedCars.map(car => (
                      <td key={car.id}>
                        <span className="price">
                          {car.discount > 0 ? (
                            <>
                              <del>{car.price.toLocaleString()} ₽</del>
                              <br />
                              {Math.round(car.price * (1 - car.discount / 100)).toLocaleString()} ₽
                            </>
                          ) : (
                            car.price.toLocaleString() + ' ₽'
                          )}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="spec-name">📅 Год выпуска</td>
                    {selectedCars.map(car => (
                      <td key={car.id}>{car.year}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="spec-name">🛣️ Пробег</td>
                    {selectedCars.map(car => (
                      <td key={car.id}>{car.mileage.toLocaleString()} км</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="spec-name">⛽ Тип двигателя</td>
                    {selectedCars.map(car => (
                      <td key={car.id}>{car.engine_type}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="spec-name">🔧 Объём двигателя</td>
                    {selectedCars.map(car => (
                      <td key={car.id}>{car.engine_volume} л</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="spec-name">💪 Мощность</td>
                    {selectedCars.map(car => (
                      <td key={car.id}>{car.engine_power} л.с.</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="spec-name">🚗 Коробка передач</td>
                    {selectedCars.map(car => (
                      <td key={car.id}>{car.transmission}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="spec-name">🎯 Привод</td>
                    {selectedCars.map(car => (
                      <td key={car.id}>{car.drive}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="spec-name">🎨 Цвет</td>
                    {selectedCars.map(car => (
                      <td key={car.id}>{car.color}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="spec-name">📦 Комплектация</td>
                    {selectedCars.map(car => (
                      <td key={car.id}>
                        {typeof car.equipment === 'string' 
                          ? car.equipment.split(',').slice(0, 3).join(', ') + '...'
                          : Array.isArray(car.equipment)
                          ? car.equipment.slice(0, 3).join(', ') + '...'
                          : 'Нет данных'
                        }
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="spec-name">🔗 Действия</td>
                    {selectedCars.map(car => (
                      <td key={car.id}>
                        <Link 
                          to={`/car/${car.id}`} 
                          className="btn btn-sm btn-primary"
                        >
                          Подробнее
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Добавление машин */}
        <div className="add-cars-section">
          <h2>
            {selectedCars.length === 0 
              ? '🚗 Выберите машины для сравнения' 
              : `📍 Добавить ещё машину (${selectedCars.length}/4)`}
          </h2>

          <div className="cars-grid">
            {allCars.map(car => {
              const isSelected = selectedCars.find(c => c.id === car.id);
              
              // 📸 Получаем фото
              const photoUrl = car.photos && car.photos.length > 0
                ? car.photos[0]
                : (car.main_photo || null);
              
              return (
                <div 
                  key={car.id} 
                  className={`car-card ${isSelected ? 'selected' : ''}`}
                >
                  <div className="car-photo">
                    {photoUrl ? (
                      <img 
                        src={`http://localhost:5000${photoUrl}`}
                        alt={`${car.brand} ${car.model}`}
                      />
                    ) : (
                      <div className="no-photo">📷</div>
                    )}
                    {isSelected && <div className="selected-badge">✓ Выбрано</div>}
                  </div>
                  <div className="car-info">
                    <h3>{car.brand} {car.model}</h3>
                    <p className="year">{car.year} год</p>
                    <p className="price">{car.price.toLocaleString()} ₽</p>
                    <button
                      className={`btn btn-sm ${isSelected ? 'btn-delete' : 'btn-primary'}`}
                      onClick={() => {
                        if (isSelected) {
                          removeCarFromComparison(car.id);
                        } else {
                          addCarToComparison(car);
                        }
                      }}
                    >
                      {isSelected ? '✕ Удалить' : '+ Добавить'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ComparisonPage;
