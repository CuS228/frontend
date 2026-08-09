import React from 'react';
import '../styles/Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>🚗 AutoX</h3>
          <p>Лучший выбор автомобилей в Краснодаре</p>
        </div>

        <div className="footer-section">
          <h4>📍 Контакты</h4>
          <p>📍 Краснодар, ул. Примерная, 123</p>
          <p>📞 <a href="tel:+79991234567">+7 (999) 123-45-67</a></p>
          <p>📧 <a href="mailto:info@autox.ru">info@autox.ru</a></p>
        </div>

        <div className="footer-section">
          <h4>🕐 Режим работы</h4>
          <p>Пн-Пт: 09:00 - 20:00</p>
          <p>Сб: 10:00 - 18:00</p>
          <p>Вс: Выходной</p>
        </div>

        <div className="footer-section">
          <h4>🔗 Ссылки</h4>
          <ul>
            <li><a href="/">Главная</a></li>
            <li><a href="/cars">Каталог</a></li>
            <li><a href="/services">Услуги</a></li>
            <li><a href="/contacts">Контакты</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2026 AutoX. Все права защищены.</p>
      </div>
    </footer>
  );
}

export default Footer;
