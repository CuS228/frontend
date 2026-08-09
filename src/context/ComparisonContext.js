import React, { createContext, useState, useEffect } from 'react';

export const ComparisonContext = createContext();

export function ComparisonProvider({ children }) {
  const [comparisonCars, setComparisonCars] = useState([]);

  // Загружаем из localStorage при загрузке
  useEffect(() => {
    const saved = localStorage.getItem('comparisonCars');
    if (saved) {
      try {
        setComparisonCars(JSON.parse(saved));
      } catch (err) {
        console.error('Ошибка загрузки сравнения:', err);
      }
    }
  }, []);

  // Сохраняем в localStorage при изменении
  useEffect(() => {
    localStorage.setItem('comparisonCars', JSON.stringify(comparisonCars));
  }, [comparisonCars]);

  const addCar = (car) => {
    if (comparisonCars.length < 4) {
      if (!comparisonCars.find(c => c.id === car.id)) {
        setComparisonCars([...comparisonCars, car]);
        console.log('✅ Авто добавлено в сравнение:', car.brand, car.model);
      } else {
        alert('⚠️ Это авто уже в сравнении');
      }
    } else {
      alert('⚠️ Максимум 4 автомобиля для сравнения');
    }
  };

  const removeCar = (carId) => {
    setComparisonCars(comparisonCars.filter(c => c.id !== carId));
    console.log('❌ Авто удалено из сравнения');
  };

  const clearComparison = () => {
    setComparisonCars([]);
    console.log('🗑️ Сравнение очищено');
  };

  return (
    <ComparisonContext.Provider value={{
      comparisonCars,
      addCar,
      removeCar,
      clearComparison
    }}>
      {children}
    </ComparisonContext.Provider>
  );
}