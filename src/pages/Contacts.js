import React from 'react';
import '../styles/Contacts.css';

function Contacts() {
  return (
    <div className="contacts-page">
      <div className="page-header">
        <h1>📍 Контакты</h1>
        <p>Свяжитесь с нами</p>
      </div>

      <div className="container">
        <div className="contacts-grid">
          {/* 📍 Адрес */}
          <div className="contact-card">
            <div className="contact-icon">📍</div>
            <h3>Адрес</h3>
            <p>Краснодар, ул. Примерная, 123</p>
            <a 
              href="https://maps.google.com/?q=Краснодар,+ул.+Примерная,+123"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              Открыть на карте
            </a>
          </div>

          {/* 📞 Телефон */}
          <div className="contact-card">
            <div className="contact-icon">📞</div>
            <h3>Телефон</h3>
            <p>+7 (999) 123-45-67</p>
            <a 
              href="tel:+79991234567"
              className="btn btn-secondary"
            >
              Позвонить
            </a>
          </div>

          {/* 📧 Email */}
          <div className="contact-card">
            <div className="contact-icon">📧</div>
            <h3>Email</h3>
            <p>info@autox.ru</p>
            <a 
              href="mailto:info@autox.ru"
              className="btn btn-secondary"
            >
              Написать письмо
            </a>
          </div>

          {/* 💬 WhatsApp */}
          <div className="contact-card">
            <div className="contact-icon">💬</div>
            <h3>WhatsApp</h3>
            <p>+7 (999) 123-45-67</p>
            <a 
              href="https://wa.me/79991234567?text=Здравствуйте!%20Интересует%20информация%20об%20автомобилях"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              Написать в WhatsApp
            </a>
          </div>
        </div>

        {/* 🕐 Режим работы */}
        <div className="working-hours">
          <h2>🕐 Режим работы</h2>
          <div className="hours-grid">
            <div className="hour-item">
              <span className="day">Пн-Пт:</span>
              <span className="time">09:00 - 20:00</span>
            </div>
            <div className="hour-item">
              <span className="day">Сб:</span>
              <span className="time">10:00 - 18:00</span>
            </div>
            <div className="hour-item">
              <span className="day">Вс:</span>
              <span className="time">Выходной</span>
            </div>
          </div>
        </div>

        {/* 📝 Форма обратной связи */}
        <div className="contact-form-section">
          <h2>📝 Форма обратной связи</h2>
          <form className="contact-form" onSubmit={(e) => {
            e.preventDefault();
            alert('✅ Спасибо за ваше сообщение! Мы свяжемся с вами в ближайшее время.');
            e.target.reset();
          }}>
            <div className="form-row">
              <div className="form-group">
                <label>Ваше имя *</label>
                <input 
                  type="text" 
                  placeholder="Иван Иванов"
                  required
                />
              </div>
              <div className="form-group">
                <label>Ваш телефон *</label>
                <input 
                  type="tel" 
                  placeholder="+7 (999) 123-45-67"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Ваш email *</label>
              <input 
                type="email" 
                placeholder="example@mail.com"
                required
              />
            </div>

            <div className="form-group">
              <label>Сообщение *</label>
              <textarea 
                placeholder="Напишите ваше сообщение..."
                rows="5"
                required
              ></textarea>
            </div>

            <button type="submit" className="btn btn-primary btn-large">
              📤 Отправить сообщение
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Contacts;
