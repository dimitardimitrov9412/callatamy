import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaCarSide } from "react-icons/fa";
import "./Auth.css";

export default function Login({ setToken }) {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleLogin = async (e) => {
        e.preventDefault();

        if (loading) return;

        setLoading(true);
        setError("");

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (response.ok) {
                if (!data.token) {
                    setError("Липсва токен за достъп.");
                    return;
                }

                localStorage.setItem("token", data.token);

                if (setToken) {
                    setToken(data.token);
                }

                navigate("/vehicles");
                return;
            }

            if (response.status === 403) {
                setError(
                    "Профилът Ви не е активиран. Проверете имейла си и потвърдете регистрацията."
                );
                return;
            }

            setError(
                data.message || "Грешен имейл или парола."
            );

        } catch (error) {
            console.error("Login error:", error);
            setError("Проблем със сървъра.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="auth-page">
            <div className="auth-card">

                <div className="auth-header">
                    <div className="auth-logo">
                        <FaCarSide />
                    </div>

                    <h2>
                        Добре дошли!
                    </h2>

                    <p>
                        Влезте във Вашия профил
                    </p>
                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form
                    className="auth-form"
                    onSubmit={handleLogin}
                >
                    <input
                        type="email"
                        name="email"
                        placeholder="Имейл"
                        value={formData.email}
                        onChange={handleChange}
                        autoComplete="email"
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Парола"
                        value={formData.password}
                        onChange={handleChange}
                        autoComplete="current-password"
                        required
                    />

                    <button
                        className="auth-btn"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner"></span>
                                Проверка...
                            </>
                        ) : (
                            "Влез"
                        )}
                    </button>
                </form>

                <div className="auth-footer">
                    Нямате профил?

                    <Link to="/register">
                        Регистрация
                    </Link>
                </div>

            </div>
        </section>
    );
}