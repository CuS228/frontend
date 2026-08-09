import React, { useState, useEffect } from 'react';
import { carService } from '../services/api';
import '../styles/AdminCars.css';

function AdminCars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedCar, setSelectedCar] = useState(null);
  const [showPhotoGallery, setShowPhotoGallery] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    minPrice: '',
    maxPrice: '',
    year: '',
    transmission: '',
    engineType: '',
  });

  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    mileage: 0,
    engine_volume: 1.5,
    engine_type: 'бензин',
    engine_power: 100,
    transmission: 'МКПП',
    drive: 'передний',
    color: 'чёрный',
    equipment: '',
    vin: '',
    price: 0,
    discount: 0,
    photos: [],
    newPhotos: [],
  });

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      const response = await carService.getAll();
      setCars(response.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Ошибка загрузки:', err);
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]:
        name === 'year' || name === 'mileage' || name === 'engine_power' || name === 'price' || name === 'discount'
          ? parseInt(value)
          : name === 'engine_volume'
          ? parseFloat(value)
          : value
    }));
  };

  const handleAddNewPhotoField = () => {
    setFormData(prev => ({
      ...prev,
      newPhotos: [...(prev.newPhotos || []), null]
    }));
  };

  const handleRemoveNewPhotoField = (index) => {
    setFormData(prev => ({
      ...prev,
      newPhotos: (prev.newPhotos || []).filter((_, i) => i !== index)
    }));
  };

  const handleNewPhotoChange = (index, file) => {
    setFormData(prev => {
      const newPhotos = [...(prev.newPhotos || [])];
      newPhotos[index] = file;
      return { ...prev, newPhotos };
    });
  };

  const handleDeleteExistingPhoto = async (photoIndex) => {
    if (!window.confirm('Удалить это фото?')) return;

    try {
      const carId = editingId || selectedCar?.id;
      if (!carId) return;

      await carService.deletePhoto(carId, photoIndex);
      alert('✅ Фото удалено');

      const response = await carService.getById(carId);
      const fullCar = response.data;

      setSelectedCar(fullCar);
      if (editingId) {
        setFormData(prev => ({
          ...prev,
          photos: fullCar.photos || [],
        }));
      }
    } catch (err) {
      console.error('❌ Ошибка удаления фото:', err.response?.data || err.message);
      alert('❌ Ошибка: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const dataToSend = { ...formData };
      delete dataToSend.photos;
      delete dataToSend.newPhotos;

      let carId;

      if (editingId) {
        await carService.update(editingId, dataToSend);
        carId = editingId;
        alert('✅ Автомобиль обновлён');
      } else {
        const response = await carService.create(dataToSend);
        carId = response.data.id;
        alert('✅ Автомобиль добавлен');
      }

      const photosToAdd = formData.newPhotos || [];
      for (let i = 0; i < photosToAdd.length; i++) {
        if (photosToAdd[i] instanceof File) {
          await carService.addPhoto(carId, photosToAdd[i]);
        }
      }

      resetForm();
      fetchCars();
    } catch (err) {
      console.error('❌ Ошибка:', err.response?.data || err.message);
      alert('❌ Ошибка: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleEdit = async (car) => {
    try {
      const response = await carService.getById(car.id);
      const fullCar = response.data;

      setFormData({
        brand: fullCar.brand || '',
        model: fullCar.model || '',
        year: fullCar.year || new Date().getFullYear(),
        mileage: fullCar.mileage || 0,
        engine_volume: fullCar.engine_volume || 1.5,
        engine_type: fullCar.engine_type || 'бензин',
        engine_power: fullCar.engine_power || 100,
        transmission: fullCar.transmission || 'МКПП',
        drive: fullCar.drive || 'передний',
        color: fullCar.color || 'чёрный',
        equipment: fullCar.equipment || '',
        vin: fullCar.vin || '',
        price: fullCar.price || 0,
        discount: fullCar.discount || 0,
        photos: fullCar.photos || [],
        newPhotos: [],
      });

      setEditingId(fullCar.id);
      setSelectedCar(fullCar);
      setShowForm(true);
      setShowPhotoGallery(true);

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      alert('❌ Ошибка загрузки машины: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Вы уверены?')) {
      try {
        await carService.delete(id);
        alert('✅ Автомобиль удалён');
        fetchCars();
      } catch (err) {
        alert('❌ Ошибка: ' + err.message);
      }
    }
  };

  const handleAddPhoto = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedCar) return;

    try {
      await carService.addPhoto(selectedCar.id, file);
      alert('✅ Фото добавлено');

      const response = await carService.getById(selectedCar.id);
      setSelectedCar(response.data);
      fetchCars();
    } catch (err) {
      alert('❌ Ошибка: ' + err.message);
    }
  };

  const handleDeletePhoto = async (photoIndex) => {
    if (!selectedCar) return;

    try {
      await carService.deletePhoto(selectedCar.id, photoIndex);
      alert('✅ Фото удалено');

      const response = await carService.getById(selectedCar.id);
      setSelectedCar(response.data);
      fetchCars();
    } catch (err) {
      console.error('❌ Ошибка удаления фото:', err.response?.data || err.message);
      alert('❌ Ошибка: ' + (err.response?.data?.message || err.message));
    }
  };

  const resetForm = () => {
    setFormData({
      brand: '',
      model: '',
      year: new Date().getFullYear(),
      mileage: 0,
      engine_volume: 1.5,
      engine_type: 'бензин',
      engine_power: 100,
      transmission: 'МКПП',
      drive: 'передний',
      color: 'чёрный',
      equipment: '',
      vin: '',
      price: 0,
      discount: 0,
      photos: [],
      newPhotos: [],
    });
    setEditingId(null);
    setShowForm(false);
    setShowPhotoGallery(false);
    setSelectedCar(null);
  };

  if (loading) return <div className="loading">Загрузка...</div>;

  return (
    <div className="admin-cars">
      <div className="admin-header-section">
        <h2>🚗 Управление автомобилями</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Закрыть' : '+ Добавить автомобиль'}
        </button>
      </div>

      {/* 📸 Галерея фото */}
      {showPhotoGallery && selectedCar && (
        <div className="photo-gallery-modal">
          <div className="photo-gallery">
            <button className="close-btn" onClick={() => setShowPhotoGallery(false)}>✕</button>

            <h3>📸 Фото: {selectedCar.brand} {selectedCar.model}</h3>

            <div className="photo-upload">
              <label htmlFor="photo-input" className="upload-label">
                + Добавить фото
              </label>
              <input
                id="photo-input"
                type="file"
                accept="image/*"
                onChange={handleAddPhoto}
                style={{ display: 'none' }}
              />
            </div>

            <div className="photos-grid">
              {Array.isArray(selectedCar.photos) && selectedCar.photos.map((photo, index) => (
                <div key={index} className="photo-item">
                  <img src={`http://localhost:5000${photo}`} alt={`Фото ${index + 1}`} />
                  <button
                    className="delete-photo-btn"
                    onClick={() => handleDeletePhoto(index)}
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 🔍 Фильтры */}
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

      {/* Форма */}
      {showForm && (
        <form className="admin-form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Редактировать' : 'Добавить'} автомобиль</h3>

          <div className="form-row">
            <div className="form-group">
              <label>Марка *</label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                placeholder="BMW, Mercedes, Audi..."
                required
              />
            </div>
            <div className="form-group">
              <label>Модель *</label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                placeholder="X5, E-Class..."
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>📸 Фото автомобиля</label>

            {editingId && (
              <div className="existing-photos">
                <h4>Текущие фото:</h4>
                <div className="photos-preview">
                  {Array.isArray(formData.photos) && formData.photos.length > 0 ? (
                    formData.photos.map((photo, index) => (
                      <div key={index} className="photo-preview-item">
                        <img
                          src={`http://localhost:5000${photo}`}
                          alt={`Фото ${index + 1}`}
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-delete"
                          onClick={() => handleDeleteExistingPhoto(index)}
                          title="Удалить это фото"
                        >
                          🗑️
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="no-photos-text">Нет загруженных фото</p>
                  )}
                </div>
              </div>
            )}

            <div className="photos-input-container">
              <h4>Добавить новые фото:</h4>
              {formData.newPhotos && formData.newPhotos.map((photo, index) => (
                <div key={`new-${index}`} className="photo-input-row">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleNewPhotoChange(index, e.target.files[0])}
                    className="photo-input"
                  />
                  {photo && <span className="file-name">✓ {photo.name}</span>}
                  {formData.newPhotos.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-delete"
                      onClick={() => handleRemoveNewPhotoField(index)}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                className="btn btn-sm btn-add-photo"
                onClick={handleAddNewPhotoField}
              >
                + Добавить ещё фото
              </button>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Год</label>
              <input
                type="number"
                name="year"
                value={formData.year}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Пробег (км)</label>
              <input
                type="number"
                name="mileage"
                value={formData.mileage}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Цена (₽) *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Объём двигателя</label>
              <input
                type="number"
                step="0.1"
                name="engine_volume"
                value={formData.engine_volume}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Тип двигателя</label>
              <select name="engine_type" value={formData.engine_type} onChange={handleChange}>
                <option value="бензин">Бензин</option>
                <option value="дизель">Дизель</option>
                <option value="гибрид">Гибрид</option>
                <option value="электро">Электро</option>
              </select>
            </div>
            <div className="form-group">
              <label>Мощность (л.с.)</label>
              <input
                type="number"
                name="engine_power"
                value={formData.engine_power}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Коробка передач</label>
              <select name="transmission" value={formData.transmission} onChange={handleChange}>
                <option value="МКПП">МКПП</option>
                <option value="АКПП">АКПП</option>
                <option value="CVT">CVT</option>
                <option value="Робот">Робот</option>
              </select>
            </div>
            <div className="form-group">
              <label>Привод</label>
              <select name="drive" value={formData.drive} onChange={handleChange}>
                <option value="передний">Передний</option>
                <option value="задний">Задний</option>
                <option value="полный">Полный</option>
              </select>
            </div>
            <div className="form-group">
              <label>Цвет</label>
              <input
                type="text"
                name="color"
                value={formData.color}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>VIN *</label>
              <input
                type="text"
                name="vin"
                value={formData.vin}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Скидка (%)</label>
              <input
                type="number"
                name="discount"
                value={formData.discount}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Комплектация</label>
            <textarea
              name="equipment"
              value={formData.equipment}
              onChange={handleChange}
              placeholder="Кондиционер, круиз-контроль..."
              rows="3"
            />
          </div>

          <div className="form-buttons">
            <button type="submit" className="btn btn-success">
              {editingId ? '💾 Обновить' : '➕ Добавить'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={resetForm}>
              ✕ Отмена
            </button>
          </div>
        </form>
      )}

      {/* Таблица */}
      <div className="cars-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Фото</th>
              <th>Марка</th>
              <th>Модель</th>
              <th>Год</th>
              <th>Цена</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {filteredCars.map(car => (
              <tr key={car.id}>
                <td>{car.id}</td>
                <td>
                  {Array.isArray(car.photos) && car.photos.length > 0 ? (
                    <img
                      src={`http://localhost:5000${car.photos[0]}`}
                      alt="Car"
                      className="table-photo"
                    />
                  ) : car.main_photo ? (
                    <img
                      src={`http://localhost:5000${car.main_photo}`}
                      alt="Car"
                      className="table-photo"
                    />
                  ) : (
                    <div className="no-photo">Нет фото</div>
                  )}
                </td>
                <td>{car.brand}</td>
                <td>{car.model}</td>
                <td>{car.year}</td>
                <td>{car.price.toLocaleString()} ₽</td>
                <td className="actions">
                  <button
                    className="btn btn-sm btn-info"
                    onClick={async () => {
                      const response = await carService.getById(car.id);
                      setSelectedCar(response.data);
                      setShowPhotoGallery(true);
                    }}
                  >
                    📸 Фото
                  </button>
                  <button
                    className="btn btn-sm btn-edit"
                    onClick={() => handleEdit(car)}
                  >
                    ✏️ Редактировать
                  </button>
                  <button
                    className="btn btn-sm btn-delete"
                    onClick={() => handleDelete(car.id)}
                  >
                    🗑️ Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminCars;
