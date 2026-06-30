import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '175px 20px' }}>
      <h1 style={{ fontSize: '72px', color: '#ff4c4c', marginBottom: '10px' }}>404</h1>
      <h2>Страницата не е намерена</h2>
      <p style={{ marginBottom: '30px' }}>Опа! Изглежда сте попаднали на невалиден линк.</p>
      <Link to="/" className="main-btn btn-hover">
        Върни се в началото
      </Link>
    </div>
  );
}