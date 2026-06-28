import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css";

export default function Profile() {
    const [user, setUser] = useState(null);
    const [passwordForm, setPasswordForm] = useState({ oldPassword: "", newPassword: "" });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:5000/api/users/profile", {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setUser(data.data);
        };
        fetchProfile();
    }, []);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        const res = await fetch("http://localhost:5000/api/users/change-password", {
            method: "PUT",
            headers: { 
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}` 
            },
            body: JSON.stringify(passwordForm)
        });
        if (res.ok) alert("Паролата е променена успешно!");
    };

    if (!user) return <div>Зареждане на профил...</div>;

    return (
        <div className="profile-page">
            <h2>Моят профил</h2>
            <div className="user-info">
                <p><strong>Име:</strong> {user.name}</p>
                <p><strong>Имейл:</strong> {user.email}</p>
                <p><strong>Брой коли:</strong> {user.vehicles?.length || 0}</p>
                <ul>
                    {user.vehicles?.map(v => <li key={v._id}>{v.make} {v.model}</li>)}
                </ul>
            </div>

            <form onSubmit={handleChangePassword} className="password-form">
                <h3>Промяна на парола</h3>
                <input type="password" placeholder="Стара парола" onChange={(e) => setPasswordForm({...passwordForm, oldPassword: e.target.value})} />
                <input type="password" placeholder="Нова парола" onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})} />
                <button type="submit">Запази нова парола</button>
            </form>
        </div>
    );
}