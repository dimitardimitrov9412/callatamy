import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AlertBanner.css';

export default function AlertBanner() {
    const [alerts, setAlerts] = useState([]);
    const [isVisible, setIsVisible] = useState(true);
    const navigate = useNavigate();
    console.log('im in alertbanner');

    const fetchAlerts = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const res = await fetch('http://localhost:5000/api/reminders/alerts', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();

            if (data.success) {
                setAlerts(data.data);
                // Ако дойдат нови данни, показваме банера отново (в случай, че е бил затворен)
                if (data.data.length > 0) setIsVisible(true);
            }
        } catch (error) {
            console.error("Грешка при зареждане на известията:", error);
        }
    };

    useEffect(() => {
        fetchAlerts(); // 1. Извикваме го при първоначално зареждане

        // 2. Слагаме "слушател" за нашето специално събитие
        window.addEventListener('remindersUpdated', fetchAlerts);

        // 3. Важно: изчистваме слушателя, ако компонентът се премахне
        return () => window.removeEventListener('remindersUpdated', fetchAlerts);
    }, []);

    if (alerts.length === 0 || !isVisible) return null;

    return (
        <div className="alert-banner">
            <div className="alert-content">
                ⚠️ <strong>Внимание:</strong> Имате {alerts.length} предстоящи/изтекли напомняния!

                <span
                    className="alert-link"
                    onClick={() => navigate(`/vehicles/${alerts[0].vehicleId._id}`)}
                    title="Кликнете, за да видите детайли"
                >
                    ({alerts[0].type} за автомобил с рег. номер {alerts[0].vehicleId.plate})
                </span>
            </div>

            <button
                onClick={() => setIsVisible(false)}
                className="alert-close-btn"
                title="Скрий това съобщение"
            >
                ✖
            </button>
        </div>
    );
}