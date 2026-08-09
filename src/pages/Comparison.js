import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ComparisonContext } from '../context/ComparisonContext';
import '../styles/Comparison.css';

function Comparison() {
  const { comparisonCars, removeCar, clearComparison } = useContext(ComparisonContext);

  if (comparisonCars.length === 0) {
    return (
      <div className="comparison-page">
        <div className="empty-comparison">
          <h1>📊 Сравнение автомобилей</h1>
          <p>Вы не выбрали автомобили для сравнения</p>
          <Link to="/cars" className="btn btn-primary">
            ← Вернуться в каталог
          </Link>
        </div>
      </div>
    );
  }

  const specs = [
    { key: 'year', label: 'Год выпуска' },
    { key: 'mileage', label: 'Пробег (км)' },
    { key: 'engine_volume', label: 'Объём двигателя (л)' },
    { key: 'engine_type', label: 'Тип двигателя' },
    { key: 'engine_power', label: 'Мощность (л.с.)' },
    { key: 'transmission', label: 'Коробка передач' },
    { key: 'drive', label: 'Привод' },
    { key: 'color', label: 'Цвет' },
    { key: 'price', label: 'Цена' },
  ];

  return (
    <div className="comparison-page">
      <div className="comparison-header">
        <h1>📊 Сравнение автомобилей</h1>
        <button className="btn btn-secondary" onClick={clearComparison}>
          Очистить сравнение
        </button>
      </div>

      <div className="comparison-table">
        <table>
          <thead>
            <tr>
              <th>Характеристика</th>
              {comparisonCars.map(car => (
                <th key={car.id}>
                  <div className="car-header">
                    <div className="car-photo">
                      {car.photoUrl ? (
                        <img
                          src={`http://localhost:5000${car.photoUrl}`}
                          alt={`${car.brand} ${car.model}`}
                        />
                      ) : (
                        <div className="no-photo">📷</div>
                      )}
                    </div>
                    <div className="car-title">
                      <h3>{car.brand} {car.model}</h3>
                      <p className="year">{car.year}</p>
                    </div>
                    <button
                      className="remove-btn"
                      onClick={() => removeCar(car.id)}
                      title="Удалить из сравнения"
                    >
                      ✕
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {specs.map(spec => (
              <tr key={spec.key}>
                <td className="spec-name">{spec.label}</td>
                {comparisonCars.map(car => (
                  <td key={car.id} className="spec-value">
                    {spec.key === 'price' ? (
                      <>
                        {car.discount > 0 && (
                          <span className="original-price">
                            {car.price.toLocaleString()} ₽
                          </span>
                        )}
                        <span className="final-price">
                          {Math.round(car.price * (1 - car.discount / 100)).toLocaleString()} ₽
                        </span>
                      </>
                    ) : (
                      car[spec.key] || '—'
                    )}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="action-row">
              <td></td>
              {comparisonCars.map(car => (
                <td key={car.id}>
                  <Link to={`/car/${car.id}`} className="btn btn-primary btn-sm">
                    Подробнее
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="comparison-footer">
        <Link to="/cars" className="btn btn-secondary">
          ← Вернуться в каталог
        </Link>
      </div>
    </div>
  );
}

export default Comparison;