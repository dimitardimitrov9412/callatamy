import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

// Регистриране на модулите на Chart.js (задължително за библиотеката)
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function ServiceRecords() {
  const { id } = useParams(); // Извлича динамичното ID от URL-а (напр. 1, 2, 3)
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    
    fetch(`http://localhost:5000/api/vehicles/${id}/service`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setChartData(data))
      .catch(err => console.error(err));
  }, [id]);

  return (
    <div>
      <Link to="/vehicles">⬅ Назад към всички автомобили</Link>
      <h2>Статистика на разходите (Автомобил #{id})</h2>
      
      {/* Рендериране на графиката, само ако данните са заредени */}
      <div style={{ maxWidth: '600px', margin: '20px auto' }}>
        {chartData ? <Bar data={chartData} /> : <p>Зареждане на графиката...</p>}
      </div>
    </div>
  );
}