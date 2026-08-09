import React, { useState } from 'react';
import { orderService } from '../services/api';
import '../styles/Contact.css';

function Contact() {
  const [formData, setFormData] = useState({
    type: 'консультация',
    name: '',
    phone: '',
    email: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await orderService.create(formData);
      alert('✅ Заявка отправлена! Мы свяжемся с вами в ближайшее время.');
      setFormData({
        type: 'консультация',
        name: '',
        phone: '',
        email: '',
        message: ''
      });
    } catch (error) {
      alert('❌ Ошибка при отправке заявки');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page">
      <h1>Свяжитесь с нами</h1>
      <form onSubmit={handleSubmit} className="contact-form">
        <input
          type="text"
          name="name"
          placeholder="Ваше имя"
          value={formData.name}
          onChange={handleChange}
          required
        />
        <input
          type="tel"
          name="phone"
          placeholder="Телефон"
          value={formData.phone}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
        />
        <select
          name="type"
          value={formData.type}
          onChange={handleChange}
        >
          <option value="консультация">Консультация</option>
          <option value="вопрос">Вопрос</option>
          <option value="предложение">Предложение</option>
        </select>
        <textarea
          name="message"
          placeholder="Сообщение"
          value={formData.message}
          onChange={handleChange}
          rows="5"
        ></textarea>
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Отправка...' : 'Отправить'}
        </button>
      </form>
    </div>
  );
}

export default Contact;
