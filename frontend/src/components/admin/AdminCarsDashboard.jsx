import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    FaCar,
    FaEdit,
    FaTrash,
    FaSearch,
} from "react-icons/fa";

import "./AdminCarsDashboard.css";

export default function AdminCarsDashboard() {
    const [cars, setCars] = useState([]);
    const [filteredCars, setFilteredCars] = useState([]);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [toast, setToast] = useState({
        show: false,
        message: "",
        type: "success",
    });

    const [selectedCar, setSelectedCar] = useState(null);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    const [editForm, setEditForm] = useState({
        make: "",
        model: "",
        year: "",
        plate: "",
        owner: "",
    });

    const navigate = useNavigate();

    console.log("MOUNTED ADMIN CARS");

    const showToast = (message, type = "success") => {
        setToast({ show: true, message, type });

        setTimeout(() => {
            setToast({ show: false, message: "", type: "success" });
        }, 2500);
    };

    // ================= FETCH CARS =================
    useEffect(() => {
        const fetchCars = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            console.log(localStorage.getItem("token"));

            try {
                const res = await fetch("http://localhost:5000/api/admin/vehicles", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                });

                if (!res.ok) throw new Error("Failed");

                const data = await res.json();

                console.log("data", data);

                setCars(data.data);
                setFilteredCars(data.data);
            } catch (err) {
                setError("Грешка при зареждане на автомобилите");
            } finally {
                setLoading(false);
            }
        };

        fetchCars();
    }, [navigate]);

    // ================= SEARCH =================
    useEffect(() => {
        const value = search.toLowerCase();

        console.log('test', cars);

        setFilteredCars(
            cars.filter(
                (c) =>
                    c.make.toLowerCase().includes(value) ||
                    c.model.toLowerCase().includes(value) ||
                    c.plate.toLowerCase().includes(value)
            )
        );
    }, [search, cars]);

    // ================= EDIT =================
    const openEdit = (car) => {
        setSelectedCar(car);
        setEditForm({
            make: car.make,
            model: car.model,
            year: car.year,
            plate: car.plate,
            owner: car.owner,
        });
        setIsEditOpen(true);
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;

        setEditForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const updateCar = async () => {
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(
                `http://localhost:5000/api/admin/vehicles/${selectedCar._id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(editForm),
                }
            );

            if (!res.ok) throw new Error();

            const updated = await res.json();

            setCars((prev) =>
                prev.map((c) =>
                    c._id === selectedCar._id ? updated.data : c
                )
            );

            setFilteredCars((prev) =>
                prev.map((c) =>
                    c._id === selectedCar._id ? updated.data : c
                )
            );

            setIsEditOpen(false);
            showToast("Автомобилът е редактиран успешно", "success");
        } catch (err) {
            showToast("Грешка при редакция", "error");
        }
    };

    // ================= DELETE =================
    const openDelete = (car) => {
        setSelectedCar(car);
        setIsDeleteOpen(true);
    };

    const deleteCar = async () => {
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(
                `http://localhost:5000/api/admin/vehicles/${selectedCar._id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!res.ok) throw new Error();

            setCars((prev) =>
                prev.filter((c) => c._id !== selectedCar._id)
            );

            setFilteredCars((prev) =>
                prev.filter((c) => c._id !== selectedCar._id)
            );

            setIsDeleteOpen(false);
            showToast("Автомобилът е изтрит успешно", "success");
        } catch (err) {
            showToast("Грешка при изтриване", "error");
        }
    };

    if (loading) {
        return (
            <div className="admin-loader">
                <span className="spinner large"></span>
            </div>
        );
    }

    return (
        <section className="admin-page">
            <div className="admin-card">

                {/* HEADER */}
                <div className="admin-header">
                    <div>
                        <div className="admin-icon">
                            <FaCar />
                        </div>
                        <h2>Админ автомобили</h2>
                        <p>Управление на всички автомобили</p>
                    </div>
                </div>

                {/* SEARCH */}
                <div className="admin-search">
                    <FaSearch />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Търси по марка, модел или номер..."
                    />
                </div>

                {/* TABLE */}
                <div className="table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Марка</th>
                                <th>Модел</th>
                                <th>Година</th>
                                <th>Рег. номер</th>
                                <th>Собственик</th>
                                <th>Действия</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredCars.map((car) => (
                                <tr key={car._id}>
                                    <td>{car.make}</td>
                                    <td>{car.model}</td>
                                    <td>{car.year}</td>
                                    <td>{car.plate}</td>
                                    <td>{car.owner?.email || "N/A"}</td>

                                    <td className="actions">
                                        <button
                                            className="edit-btn"
                                            onClick={() => openEdit(car)}
                                        >
                                            <FaEdit />
                                        </button>

                                        <button
                                            className="delete-btn"
                                            onClick={() => openDelete(car)}
                                        >
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* EDIT MODAL */}
                {isEditOpen && (
                    <div className="modal-overlay" onClick={() => setIsEditOpen(false)}>
                        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                            <h2>Редакция автомобил</h2>

                            <input name="brand" value={editForm.make} onChange={handleEditChange} />
                            <input name="model" value={editForm.model} onChange={handleEditChange} />
                            <input name="year" value={editForm.year} onChange={handleEditChange} />
                            <input name="plateNumber" value={editForm.plate} onChange={handleEditChange} />
                            <input name="owner" value={editForm.owner} onChange={handleEditChange} />

                            <div className="modal-actions">
                                <button onClick={() => setIsEditOpen(false)}>Cancel</button>
                                <button onClick={updateCar}>Save</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* DELETE MODAL */}
                {isDeleteOpen && (
                    <div className="modal-overlay" onClick={() => setIsDeleteOpen(false)}>
                        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                            <h2>Изтриване</h2>
                            <p>Сигурен ли си, че искаш да изтриеш този автомобил?</p>

                            <div className="modal-actions">
                                <button onClick={() => setIsDeleteOpen(false)}>Не</button>
                                <button onClick={deleteCar}>Да, изтрий</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* TOAST */}
                {toast.show && (
                    <div className={`toast ${toast.type}`}>
                        {toast.message}
                    </div>
                )}

            </div>
        </section>
    );
}