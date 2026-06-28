import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    FaCar,
    FaSearch,
    FaPlus,
    FaRegEdit,
    FaTrash,
    FaTimes,
    FaCheckCircle
} from "react-icons/fa";

import "./MyVehicles.css";

export default function MyVehicles() {
    const navigate = useNavigate();

    const [vehicles, setVehicles] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");

    const [loading, setLoading] = useState(true);

    const [make, setMake] = useState("");
    const [model, setModel] = useState("");
    const [year, setYear] = useState("");
    const [plate, setPlate] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [editMake, setEditMake] = useState("");
    const [editModel, setEditModel] = useState("");
    const [editYear, setEditYear] = useState("");
    const [editPlate, setEditPlate] = useState("");

    // ADD
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [addForm, setAddForm] = useState({
        make: "",
        model: "",
        year: "",
        plate: ""
    });

    // EDIT
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selected, setSelected] = useState(null);
    const [editForm, setEditForm] = useState({
        make: "",
        model: "",
        year: "",
        plate: ""
    });

    // DELETE
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    // TOAST
    const [toast, setToast] = useState({
        show: false,
        message: "",
        type: "success"
    });

    const [deleteCar, setDeleteCar] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const openDeleteModal = (car) => {
        console.log('in opendelete modal', car);
        setDeleteCar(car);
        setIsDeleteModalOpen(true);
    };

    const closeDeleteModal = () => {
        setDeleteCar(null);
        setIsDeleteModalOpen(false);
    };

    const showToast = (message, type = "success") => {
        setToast({ show: true, message, type });

        setTimeout(() => {
            setToast({ show: false, message: "", type: "success" });
        }, 2500);
    };


    // ================= DELETE =================
    const handleDeleteVehicle = async () => {
        const id = deleteCar._id
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(
                `http://localhost:5000/api/vehicles/${id}`,
                {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            if (!res.ok) throw new Error();

            setVehicles((prev) => prev.filter((v) => v._id !== id));

            showToast("Автомобилът е изтрит успешно", "success");
            closeDeleteModal();
        } catch (err) {
            console.log('err', err);
            setError("Грешка при изтриване");
            closeDeleteModal();
        }
    };

    // ================= EDIT START =================
    const handleStartEdit = (vehicle) => {
        setEditingId(vehicle._id);
        setEditMake(vehicle.make);
        setEditModel(vehicle.model);
        setEditYear(vehicle.year);
        setEditPlate(vehicle.plate);
    };

    // ================= EDIT SAVE =================
    const handleSaveEdit = async (id) => {
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(
                `http://localhost:5000/api/vehicles/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        make: editMake,
                        model: editModel,
                        year: editYear,
                        plate: editPlate,
                    }),
                }
            );

            if (!res.ok) throw new Error();

            showToast("Автомобилът е редактиран успешно", "success");

            const updated = await res.json();

            setVehicles((prev) =>
                prev.map((v) => (v._id === id ? (updated.data || updated) : v))
            );

            setEditingId(null);
        } catch (err) {
            setError("Грешка при запис");
        }
    };


    // ================= FETCH =================
    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        const fetchVehicles = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/vehicles", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await res.json();

                setVehicles(data);
                setFiltered(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchVehicles();
    }, [navigate]);

    // ================= SEARCH =================
    useEffect(() => {
        const value = search.toLowerCase();

        setFiltered(
            vehicles.filter(v =>
                v.make?.toLowerCase().includes(value) ||
                v.model?.toLowerCase().includes(value) ||
                v.plate?.toLowerCase().includes(value)
            )
        );
    }, [search, vehicles]);

    // ================= ADD =================
    const handleAddChange = (e) => {
        setAddForm({ ...addForm, [e.target.name]: e.target.value });
    };

    const handleAddVehicle = async (e) => {
        e.preventDefault(); // 🔴 MUST BE FIRST LINE

        const token = localStorage.getItem("token");


        try {
            const response = await fetch("http://localhost:5000/api/vehicles", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ make, model, year, plate }),
            });


            if (response.status === 401 || response.status === 403) {
                alert("Сесията ви е изтекла. Моля, влезте отново.");

                // 1. Трием невалидния токен
                localStorage.removeItem("token");

                // 2. Пренасочваме към логин страницата (и React автоматично ще скрие менюто, защото токенът го няма)
                window.location.href = "/login";
                return; // Спираме изпълнението нататък
            }

            if (!response.ok) {
                setError("Грешка при добавяне на автомобила");
                return;
            }

            const newVehicle = await response.json();

            setVehicles((prev) => [...prev, newVehicle]);

            setMake("");
            setModel("");
            setYear("");
            setPlate("");

            showToast("Автомобилът е добавен успешно", "success");
        } catch (err) {
            setError("Проблем със сървъра");
        }
    };

    // ================= OPEN MODALS =================
    const openEdit = (v) => {
        setSelected(v);
        setEditForm({
            make: v.make,
            model: v.model,
            year: v.year,
            plate: v.plate
        });
        setIsEditOpen(true);
    };

    const openDelete = (v) => {
        setSelected(v);
        setIsDeleteOpen(true);
    };

    if (loading) {
        return (
            <div className="vehicles-loader">
                <span className="spinner large"></span>
            </div>
        );
    }

    return (
        <section className="my-vehicles-page">

            {/* HEADER */}
            <div className="my-vehicles-header">
                <div>
                    <h1>Моите автомобили</h1>
                    <p>Управление на личните ти автомобили</p>
                </div>

                {/* <button className="logout-btn" onClick={handleLogout}>
          Изход
        </button> */}
            </div>

            {/* ERROR */}
            {error && <div className="error-box">{error}</div>}

            {/* ADD VEHICLE CARD */}
            <div className="card add-card">
                <h3>➕ Добави автомобил</h3>

                <form onSubmit={handleAddVehicle} className="form-grid">
                    <input
                        type="text"
                        placeholder="Марка"
                        value={make}
                        onChange={(e) => setMake(e.target.value)}
                        required
                    />

                    <input
                        type="text"
                        placeholder="Модел"
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        required
                    />

                    <input
                        type="number"
                        placeholder="Година"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        required
                    />

                    <input
                        type="text"
                        placeholder="Рег. номер"
                        value={plate}
                        onChange={(e) => setPlate(e.target.value)}
                        required
                    />

                    <button type="submit" className="btn-primary">
                        Добави
                    </button>
                </form>
            </div>

            {/* VEHICLES LIST */}
            <div className="vehicles-container">

                {vehicles.length === 0 ? (
                    <div className="empty-state">
                        Нямаш добавени автомобили
                    </div>
                ) : (
                    vehicles.map((vehicle) => (
                        <div key={vehicle._id} className="vehicle-card">

                            {editingId === vehicle._id ? (
                                <div className="edit-grid">

                                    <input
                                        value={editMake}
                                        onChange={(e) => setEditMake(e.target.value)}
                                    />

                                    <input
                                        value={editModel}
                                        onChange={(e) => setEditModel(e.target.value)}
                                    />

                                    <input
                                        type="number"
                                        value={editYear}
                                        onChange={(e) => setEditYear(e.target.value)}
                                    />

                                    <input
                                        value={editPlate}
                                        onChange={(e) => setEditPlate(e.target.value)}
                                    />

                                    <div className="actions">
                                        <button
                                            className="btn-success"
                                            onClick={() =>
                                                handleSaveEdit(vehicle._id, {
                                                    make: editMake,
                                                    model: editModel,
                                                    year: editYear,
                                                    plate: editPlate,
                                                })
                                            }
                                        >
                                            💾 Запази
                                        </button>

                                        <button
                                            className="btn-danger"
                                            onClick={() => setEditingId(null)}
                                        >
                                            Отказ
                                        </button>
                                    </div>

                                </div>
                            ) : (
                                <div
                                    className="vehicle-row"
                                    onClick={() => {
                                        console.log("Кликнаха ме! Ето данните за колата:", vehicle);
                                        if (vehicle && vehicle._id) {
                                            navigate(`/vehicles/${vehicle._id}`);
                                        } else {
                                            console.error("Грешка: Колата няма _id!", vehicle);
                                        }
                                    }}
                                >
                                    <div className="vehicle-info">
                                        <strong>
                                            {vehicle.make} {vehicle.model}
                                        </strong>
                                        <div className="vehicle-info-meta">
                                            <span className="badge">{vehicle.year} г.</span>
                                            <span className="badge">{vehicle.plate}</span>
                                        </div>
                                    </div>

                                    <div className="vehicle-actions">
                                        <button
                                            className="icon-btn edit"
                                            onClick={(e) => {
                                                e.stopPropagation(); // Спира събитието да стигне до vehicle-row!
                                                handleStartEdit(vehicle);
                                            }}
                                            title="Редакция"
                                        >
                                            ✏️
                                        </button>

                                        <button
                                            className="icon-btn delete"
                                            onClick={(e) => {
                                                e.stopPropagation(); // Спира събитието да стигне до vehicle-row!
                                                openDeleteModal(vehicle);
                                            }}
                                            title="Изтриване"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            )}

                        </div>
                    ))
                )}

            </div>

            {/* TOAST */}
            {toast.show && (
                <div className={`toast ${toast.type}`}>
                    {toast.message}
                </div>
            )}

            {isDeleteModalOpen && (
                <div className="modal-overlay" onClick={closeDeleteModal}>
                    <div
                        className="modal-card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2>Изтриване на автомобил</h2>

                        <p style={{ marginTop: "15px", color: "#64748b" }}>
                            Сигурен ли си, че искаш да изтриеш{" "}
                            <strong>
                                {deleteCar?.make} {deleteCar?.model}
                            </strong>
                            ?
                        </p>

                        <div className="modal-actions">
                            <button
                                onClick={closeDeleteModal}
                                className="cancel-btn"
                            >
                                Не
                            </button>

                            <button
                                onClick={handleDeleteVehicle}
                                className="delete-confirm-btn"
                            >
                                Да, изтрий
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </section>
    );
}