import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    FaUsers,
    FaRegEdit,
    FaSearch,
    FaUserShield,
    FaUser,
    FaCheckCircle,
    FaTimesCircle,
    FaTrash
} from "react-icons/fa";

import "./AdminDashboard.css";

export default function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedUser, setSelectedUser] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editForm, setEditForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        role: "",
        isVerified: false,
    });

    const [toast, setToast] = useState({
        show: false,
        message: "",
        type: "success", // success | error
    });

    const [deleteUser, setDeleteUser] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const openDeleteModal = (user) => {
        setDeleteUser(user);
        setIsDeleteModalOpen(true);
    };

    const closeDeleteModal = () => {
        setDeleteUser(null);
        setIsDeleteModalOpen(false);
    };

    const handleDeleteUser = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/users/${deleteUser._id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                throw new Error("Delete failed");
            }

            // remove from UI
            setUsers((prev) => prev.filter((u) => u._id !== deleteUser._id));
            setFilteredUsers((prev) =>
                prev.filter((u) => u._id !== deleteUser._id)
            );

            showToast("Потребителят беше изтрит успешно", "success");

            closeDeleteModal();
        } catch (err) {
            console.error(err);
            showToast("Грешка при изтриване", "error");
        }
    };

    const showToast = (message, type = "success") => {
        setToast({
            show: true,
            message,
            type,
        });

        setTimeout(() => {
            setToast(prev => ({
                ...prev,
                show: false
            }));
        }, 3000);
    };

    const openEditModal = (user) => {
        setSelectedUser(user);
        setEditForm({
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            isVerified: user.isVerified,
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
    };

    const handleEditChange = (e) => {
        const { name, value, type, checked } = e.target;

        setEditForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleUpdateUser = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/users/${selectedUser._id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(editForm),
                }
            );

            if (!response.ok) {
                throw new Error("Update failed");
            }

            const updatedUser = await response.json();

            setUsers((prev) =>
                prev.map((u) =>
                    u._id === selectedUser._id ? updatedUser.data : u
                )
            );

            setFilteredUsers((prev) =>
                prev.map((u) =>
                    u._id === selectedUser._id ? updatedUser.data : u
                )
            );

            showToast("Потребителят беше редактиран успешно", "success");
            closeModal();
        } catch (err) {
            console.error(err);
            alert("Грешка при ъпдейт");
        }
    };

    const navigate = useNavigate();

    useEffect(() => {
        const fetchUsers = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                navigate("/login");
                return;
            }

            try {
                const response = await fetch(
                    "http://localhost:5000/api/admin/users",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (response.status === 403) {
                    navigate("/");
                    return;
                }

                const data = await response.json();

                if (response.status === 401) {
                    localStorage.removeItem("token");
                    navigate("/login");
                    return;
                }

                setUsers(data.data);
                setFilteredUsers(data.data);
            } catch (err) {
                setError("Възникна грешка при зареждане.");
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [navigate]);

    useEffect(() => {
        const value = search.toLowerCase();

        setFilteredUsers(
            users.filter(
                (u) =>
                    u.firstName.toLowerCase().includes(value) ||
                    u.lastName.toLowerCase().includes(value) ||
                    u.email.toLowerCase().includes(value)
            )
        );
    }, [search, users]);

    if (loading) {
        return (
            <section className="admin-page">
                <div className="admin-loader">

                    <span className="spinner large"></span>

                    <h3>Зареждане...</h3>

                </div>
            </section>
        );
    }

    return (
        <section className="admin-page">
            {toast.show && (
                <div className={`toast ${toast.type}`}>
                    {toast.message}
                </div>
            )}

            <div className="admin-card">

                <div className="admin-header">

                    <div>

                        <div className="admin-icon">
                            <FaUsers />
                        </div>

                        <h2>Административен панел</h2>

                        <p>Управление на потребителите</p>

                    </div>

                    <div className="admin-stat">

                        <span>Общо потребители</span>

                        <strong>{users.length}</strong>

                    </div>

                </div>

                {error && <div className="auth-error">{error}</div>}

                <div className="admin-search">

                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Търси по име или имейл..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                </div>

                <div className="table-wrapper">

                    <table className="admin-table">

                        <thead>

                            <tr>
                                <th>Потребител</th>
                                <th>Email</th>
                                <th>Роля</th>
                                <th>Статус</th>
                                <th>Действия</th>
                            </tr>

                        </thead>

                        <tbody>

                            {filteredUsers.map((user) => (
                                <tr key={user._id}>

                                    <td>

                                        <div className="user-info">

                                            <div className="user-avatar">
                                                {user.firstName[0]}
                                                {user.lastName[0]}
                                            </div>

                                            <div>

                                                <strong>
                                                    {user.firstName} {user.lastName}
                                                </strong>

                                            </div>

                                        </div>

                                    </td>

                                    <td>{user.email}</td>

                                    <td>

                                        <span
                                            className={
                                                user.role === "Admin"
                                                    ? "badge admin"
                                                    : "badge user"
                                            }
                                        >
                                            {user.role === "Admin" ? (
                                                <>
                                                    <FaUserShield />
                                                    Admin
                                                </>
                                            ) : (
                                                <>
                                                    <FaUser />
                                                    User
                                                </>
                                            )}
                                        </span>

                                    </td>

                                    <td>

                                        {user.isVerified ? (
                                            <span className="status verified">
                                                <FaCheckCircle />
                                                Потвърден
                                            </span>
                                        ) : (
                                            <span className="status unverified">
                                                <FaTimesCircle />
                                                Непотвърден
                                            </span>
                                        )}

                                    </td>

                                    <td className="actions">
                                        <button
                                            className="edit-btn"
                                            onClick={() => openEditModal(user)}
                                        >
                                            <FaRegEdit />
                                        </button>

                                        <button
                                            className="delete-btn"
                                            onClick={() => openDeleteModal(user)}
                                        >
                                            <FaTrash />
                                        </button>
                                    </td>

                                </tr>
                            ))}

                        </tbody>

                    </table>

                </div>

                {isModalOpen && (
                    <div className="modal-overlay" onClick={closeModal}>
                        <div className="modal-card" onClick={(e) => e.stopPropagation()}>

                            <h2>Редакция на потребител</h2>

                            <div className="modal-form">

                                <input
                                    name="firstName"
                                    value={editForm.firstName}
                                    onChange={handleEditChange}
                                    placeholder="Име"
                                />

                                <input
                                    name="lastName"
                                    value={editForm.lastName}
                                    onChange={handleEditChange}
                                    placeholder="Фамилия"
                                />

                                <input
                                    name="email"
                                    value={editForm.email}
                                    onChange={handleEditChange}
                                    placeholder="Email"
                                />

                                <select
                                    name="role"
                                    value={editForm.role}
                                    onChange={handleEditChange}
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>

                                <label className="checkbox">
                                    <input
                                        type="checkbox"
                                        name="isVerified"
                                        checked={editForm.isVerified}
                                        onChange={handleEditChange}
                                    />
                                    Verified
                                </label>

                                <div className="modal-actions">
                                    <button onClick={closeModal} className="cancel-btn">
                                        Cancel
                                    </button>

                                    <button onClick={handleUpdateUser} className="save-btn">
                                        Save
                                    </button>
                                </div>

                            </div>

                        </div>
                    </div>
                )}

                {isDeleteModalOpen && (
                    <div className="modal-overlay" onClick={closeDeleteModal}>
                        <div
                            className="modal-card"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h2>Изтриване на потребител</h2>

                            <p style={{ marginTop: "15px", color: "#64748b" }}>
                                Сигурен ли си, че искаш да изтриеш{" "}
                                <strong>
                                    {deleteUser.firstName} {deleteUser.lastName}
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
                                    onClick={handleDeleteUser}
                                    className="delete-confirm-btn"
                                >
                                    Да, изтрий
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </section>

    );
}