import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./CarDetails.css";

export default function CarDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    // =========================
    // STATE
    // =========================
    const [car, setCar] = useState(null);
    const [refuelings, setRefuelings] = useState([]);
    const [services, setServices] = useState([]);
    const [reminders, setReminders] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activeTab, setActiveTab] = useState("refueling");

    // MODALS
    const [showRefuelModal, setShowRefuelModal] = useState(false);
    const [showServiceModal, setShowServiceModal] = useState(false);
    const [showReminderModal, setShowReminderModal] = useState(false);

    // FORMS
    const [refuelForm, setRefuelForm] = useState({
        liters: "",
        pricePerLiter: "",
        odometer: "",
        date: ""
    });

    const [serviceForm, setServiceForm] = useState({
        serviceType: "",
        description: "",
        price: "",
        odometer: "",
        date: ""
    });

    const [reminderForm, setReminderForm] = useState({
        type: "Винетка",
        dueDate: "",
        dueOdometer: ""
    });

    // =========================
    // AUTH HANDLER
    // =========================
    const handleAuthError = (res) => {
        if (res.status === 401 || res.status === 403) {
            localStorage.removeItem("token");
            navigate("/login");
            return true;
        }
        return false;
    };

    // =========================
    // FETCH DATA
    // =========================
    const fetchData = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        try {
            const carRes = await fetch(`http://localhost:5000/api/vehicles/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (handleAuthError(carRes)) return;

            const carData = await carRes.json();
            setCar(carData.data);

            const refuelRes = await fetch(
                `http://localhost:5000/api/refuelings/vehicle/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const refuelData = await refuelRes.json();
            setRefuelings(refuelData.data || []);

            const serviceRes = await fetch(
                `http://localhost:5000/api/services/vehicle/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const serviceData = await serviceRes.json();
            setServices(serviceData.data || []);

            const reminderRes = await fetch(
                `http://localhost:5000/api/reminders/vehicle/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const reminderData = await reminderRes.json();
            setReminders(reminderData.data || []);

            setLoading(false);
        } catch (err) {
            console.error(err);
            setError("Грешка при зареждане на данните");
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    // =========================
    // ADD REFUELING
    // =========================
    const handleAddRefueling = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem("token");
        const total = Number(refuelForm.liters) * Number(refuelForm.pricePerLiter);

        try {
            const res = await fetch("http://localhost:5000/api/refuelings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...refuelForm,
                    totalPrice: total, // Изпращаме го като totalPrice към бекенда
                    vehicleId: id
                })
            });

            if (handleAuthError(res)) return;

            if (res.ok) {
                setShowRefuelModal(false);
                setRefuelForm({
                    liters: "",
                    totalPrice: "",
                    odometer: "",
                    date: ""
                });
                fetchData();
            }
        } catch (err) {
            console.error(err);
        }
    };

    // =========================
    // ADD SERVICE
    // =========================
    const handleAddService = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem("token");

        try {
            const res = await fetch("http://localhost:5000/api/services", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ ...serviceForm, vehicleId: id })
            });

            if (handleAuthError(res)) return;

            if (res.ok) {
                setShowServiceModal(false);
                setServiceForm({
                    liters: "",
                    pricePerLiter: "",
                    odometer: "",
                    date: ""
                });
                fetchData();
            }
        } catch (err) {
            console.error(err);
        }
    };

    // =========================
    // ADD REMINDER
    // =========================
    const handleAddReminder = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem("token");

        try {
            const res = await fetch("http://localhost:5000/api/reminders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ ...reminderForm, vehicleId: id })
            });

            if (handleAuthError(res)) return;

            if (res.ok) {
                setShowReminderModal(false);
                setReminderForm({
                    type: "Винетка",
                    dueDate: "",
                    dueOdometer: ""
                });
                fetchData();
                window.dispatchEvent(new Event('remindersUpdated'));
            }
        } catch (err) {
            console.error(err);
        }
    };

    // =========================
    // TOGGLE REMINDER
    // =========================
    const handleToggleReminder = async (reminderId) => {
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(
                `http://localhost:5000/api/reminders/${reminderId}/toggle`,
                {
                    method: "PUT",
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (res.ok) {
                fetchData();
                window.dispatchEvent(new Event('remindersUpdated'));
            }
        } catch (err) {
            console.error(err);
        }
    };

    // =========================
    // STATS
    // =========================
    const totalRefuelCost = refuelings.reduce(
        (sum, item) => sum + (Number(item.totalPrice) || 0),
        0
    );

    const totalServiceCost = services.reduce(
        (sum, item) => sum + (Number(item.price) || 0),
        0
    );

    const grandTotal = totalRefuelCost + totalServiceCost;

    // =========================
    // LOADING / ERROR
    // =========================
    if (loading) return <div className="page-loader">Зареждане...</div>;
    if (error) return <div className="page-error">{error}</div>;

    return (
        <div className="car-details-page">

            {/* ================= HEADER ================= */}
            <div className="car-header-card">
                <div className="car-title">
                    🚗 {car?.make} {car?.model}
                </div>

                <div className="car-meta">
                    <span>Година: <strong>{car?.year}</strong></span>
                    <span>Рег. номер: <strong>{car?.plate}</strong></span>
                </div>
            </div>

            {/* ================= TABS ================= */}
            <div className="tabs">
                <button
                    className={activeTab === "refueling" ? "tab active" : "tab"}
                    onClick={() => setActiveTab("refueling")}
                >
                    ⛽ Зареждания
                </button>

                <button
                    className={activeTab === "service" ? "tab active" : "tab"}
                    onClick={() => setActiveTab("service")}
                >
                    🔧 Ремонти
                </button>

                <button
                    className={activeTab === "stats" ? "tab active" : "tab"}
                    onClick={() => setActiveTab("stats")}
                >
                    📊 Статистика
                </button>

                <button
                    className={activeTab === "reminders" ? "tab active" : "tab"}
                    onClick={() => setActiveTab("reminders")}
                >
                    🔔 Напомняния
                </button>
            </div>

            {/* ================= REFUELING ================= */}
            {activeTab === "refueling" && (
                <div className="section">

                    <button
                        className="btn-primary fuel-button"
                        onClick={() => setShowRefuelModal(true)}
                    >
                        + Добави зареждане
                    </button>

                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Дата</th>
                                <th>Литри</th>
                                <th>Цена за л.</th>
                                <th>Цена</th>
                                <th>Километри</th>
                                <th>Разход</th>
                            </tr>
                        </thead>

                        <tbody>
                            {refuelings && refuelings.map(r => {
                                // Застраховаме се, че стойностите са числа
                                const price = Number(r.totalPrice) || 0;
                                const liters = Number(r.liters) || 0;

                                // Смятаме цената за литър за таблицата
                                const pricePerLiter = liters > 0 ? (price / liters).toFixed(2) : "0.00";

                                return (
                                    <tr key={r._id}>
                                        <td>{r.date ? new Date(r.date).toLocaleDateString("bg-BG") : "-"}</td>
                                        <td>{liters} л.</td>

                                        <td style={{ fontWeight: 'bold' }}>
                                            {pricePerLiter} €/л.
                                        </td>

                                        <td>{price.toFixed(2)} €</td>

                                        <td>{r.odometer || 0} км</td>
                                        <td className="highlight">
                                            {r.averageConsumption ? `${r.averageConsumption} л.` : "-"}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ================= SERVICES ================= */}
            {activeTab === "service" && (
                <div className="section">

                    <button
                        className="btn-primary"
                        onClick={() => setShowServiceModal(true)}
                    >
                        + Добави ремонт
                    </button>

                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Дата</th>
                                <th>Тип</th>
                                <th>Описание</th>
                                <th>Цена</th>
                                <th>Километраж</th>
                            </tr>
                        </thead>

                        <tbody>
                            {services.map(s => (
                                <tr key={s._id}>
                                    <td>{new Date(s.date).toLocaleDateString("bg-BG")}</td>
                                    <td>{s.serviceType}</td>
                                    <td>{s.description}</td>
                                    <td>{s.price} € </td>
                                    <td>{s.odometer || "-"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ================= STATS ================= */}
            {activeTab === "stats" && (
                <div className="stats-grid">

                    <div className="stat-card fuel">
                        <h3>⛽ Гориво</h3>
                        <p>{totalRefuelCost.toFixed(2)} € </p>
                    </div>

                    <div className="stat-card service">
                        <h3>🔧 Ремонти</h3>
                        <p>{totalServiceCost.toFixed(2)} €</p>
                    </div>

                    <div className="stat-card total">
                        <h3>💰 Общо</h3>
                        <p>{grandTotal.toFixed(2)} €</p>
                    </div>

                </div>
            )}

            {/* ================= REMINDERS ================= */}
            {activeTab === "reminders" && (
                <div className="section">

                    <button
                        className="btn-primary"
                        onClick={() => setShowReminderModal(true)}
                    >
                        + Ново напомняне
                    </button>

                    <div className="reminders-list">
                        {reminders.map(rem => (
                            <div
                                key={rem._id}
                                className={`reminder-card ${rem.isActive ? "" : "inactive"}`}
                            >
                                <div>
                                    <strong>{rem.type}</strong>

                                    {rem.dueDate && (
                                        <p>📅 {new Date(rem.dueDate).toLocaleDateString("bg-BG")}</p>
                                    )}

                                    {rem.dueOdometer && (
                                        <p>🚗 {rem.dueOdometer} км</p>
                                    )}
                                </div>

                                <button
                                    className={rem.isActive ? "btn-active" : "btn-inactive"}
                                    onClick={() => handleToggleReminder(rem._id)}
                                >
                                    {rem.isActive ? "Активно" : "Завършено"}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ================= REFUEL MODAL ================= */}
            {showRefuelModal && (
                <div className="modal-overlay" onClick={() => setShowRefuelModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <h2>⛽ Добави зареждане</h2>

                        <form onSubmit={handleAddRefueling}>
                            <input
                                type="number"
                                placeholder="Литри"
                                value={refuelForm.liters}
                                onChange={(e) =>
                                    setRefuelForm({ ...refuelForm, liters: e.target.value })
                                }
                            />

                            <input
                                type="number"
                                step="0.01" // Позволява десетични числа (напр. 1.50)
                                placeholder="Цена за литър (€)"
                                value={refuelForm.pricePerLiter}
                                onChange={(e) =>
                                    setRefuelForm({ ...refuelForm, pricePerLiter: e.target.value })
                                }
                                required
                            />

                            <input
                                type="number"
                                placeholder="Километраж"
                                value={refuelForm.odometer}
                                onChange={(e) =>
                                    setRefuelForm({ ...refuelForm, odometer: e.target.value })
                                }
                            />

                            <input
                                type="date"
                                value={refuelForm.date}
                                onChange={(e) =>
                                    setRefuelForm({ ...refuelForm, date: e.target.value })
                                }
                            />

                            <div className="modal-actions">
                                <button type="submit" className="btn-primary">
                                    Запази
                                </button>

                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={() => setShowRefuelModal(false)}
                                >
                                    Отказ
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showServiceModal && (
                <div className="modal-overlay" onClick={() => setShowServiceModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <h2>🔧 Добави ремонт</h2>

                        <form onSubmit={handleAddService}>
                            <input
                                type="text"
                                placeholder="Тип ремонт"
                                value={serviceForm.serviceType}
                                onChange={(e) =>
                                    setServiceForm({ ...serviceForm, serviceType: e.target.value })
                                }
                            />

                            <textarea
                                placeholder="Описание"
                                value={serviceForm.description}
                                onChange={(e) =>
                                    setServiceForm({ ...serviceForm, description: e.target.value })
                                }
                            />

                            <input
                                type="number"
                                placeholder="Цена"
                                value={serviceForm.price}
                                onChange={(e) =>
                                    setServiceForm({ ...serviceForm, price: e.target.value })
                                }
                            />

                            <input
                                type="number"
                                placeholder="Километраж"
                                value={serviceForm.odometer}
                                onChange={(e) =>
                                    setServiceForm({ ...serviceForm, odometer: e.target.value })
                                }
                            />

                            <input
                                type="date"
                                value={serviceForm.date}
                                onChange={(e) =>
                                    setServiceForm({ ...serviceForm, date: e.target.value })
                                }
                            />

                            <div className="modal-actions">
                                <button type="submit" className="btn-primary">
                                    Запази
                                </button>

                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={() => setShowServiceModal(false)}
                                >
                                    Отказ
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showReminderModal && (
                <div className="modal-overlay" onClick={() => setShowReminderModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <h2>🔔 Ново напомняне</h2>

                        <form onSubmit={handleAddReminder}>
                            <select
                                value={reminderForm.type}
                                onChange={(e) =>
                                    setReminderForm({ ...reminderForm, type: e.target.value })
                                }
                            >
                                <option>Винетка</option>
                                <option>Гражданска отговорност</option>
                                <option>Технически преглед</option>
                                <option>Смяна на масло</option>
                                <option>Смяна на гуми</option>
                            </select>

                            <input
                                type="date"
                                value={reminderForm.dueDate}
                                onChange={(e) =>
                                    setReminderForm({ ...reminderForm, dueDate: e.target.value })
                                }
                            />

                            <input
                                type="number"
                                placeholder="Километри"
                                value={reminderForm.dueOdometer}
                                onChange={(e) =>
                                    setReminderForm({
                                        ...reminderForm,
                                        dueOdometer: e.target.value
                                    })
                                }
                            />

                            <div className="modal-actions">
                                <button type="submit" className="btn-primary">
                                    Създай
                                </button>

                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={() => setShowReminderModal(false)}
                                >
                                    Отказ
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}