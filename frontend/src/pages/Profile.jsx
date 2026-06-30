import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css"; 

export default function Profile() {
    const [user, setUser] = useState(null);
    const [passwordForm, setPasswordForm] = useState({ 
        oldPassword: "", 
        newPassword: "", 
        confirmPassword: "" // Добавено ново поле в state-а
    });
    
    // Състояния за съобщения към потребителя
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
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
        
        // Нулираме съобщенията при нов опит
        setError("");
        setSuccess("");

        // 1. Валидация: Проверка дали двете нови пароли съвпадат
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setError("Новите пароли не съвпадат! Моля, опитайте отново.");
            return; // Спираме изпълнението, не пращаме заявка към бекенда
        }

        // 2. Валидация: Проверка за минимална дължина (по желание, но е добра практика)
        if (passwordForm.newPassword.length < 6) {
            setError("Новата парола трябва да бъде поне 6 символа.");
            return;
        }

        // Пращаме към бекенда (в body НЕ изпращаме confirmPassword, бекендът няма нужда от него)
        const res = await fetch("http://localhost:5000/api/users/change-password", {
            method: "PUT",
            headers: { 
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}` 
            },
            body: JSON.stringify({
                oldPassword: passwordForm.oldPassword,
                newPassword: passwordForm.newPassword
            })
        });
        
        const data = await res.json();

        if (res.ok) {
            setSuccess("Паролата е променена успешно!");
            // Изчистваме формата след успешен запис
            setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
        } else {
            // Показваме грешката, върната от бекенда (напр. "Грешна стара парола")
            setError(data.message || "Възникна грешка при смяната на паролата.");
        }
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
                
                {/* Показване на съобщения за грешка или успех */}
                {error && <div style={{ color: "red", marginBottom: "10px" }}>{error}</div>}
                {success && <div style={{ color: "green", marginBottom: "10px" }}>{success}</div>}

                <input 
                    type="password" 
                    placeholder="Стара парола" 
                    value={passwordForm.oldPassword}
                    required
                    onChange={(e) => setPasswordForm({...passwordForm, oldPassword: e.target.value})} 
                />
                <input 
                    type="password" 
                    placeholder="Нова парола" 
                    value={passwordForm.newPassword}
                    required
                    onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})} 
                />
                
                {/* Новото поле за повторение на паролата */}
                <input 
                    type="password" 
                    placeholder="Повтори новата парола" 
                    value={passwordForm.confirmPassword}
                    required
                    onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})} 
                />
                
                <button type="submit">Запази нова парола</button>
            </form>
        </div>
    );
}