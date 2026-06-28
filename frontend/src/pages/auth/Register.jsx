import { useState } from "react";
import { Link } from "react-router-dom";
import { FaCarSide } from "react-icons/fa";
import "./Auth.css";

export default function Register() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setIsSuccess(true);
      } else {
        setError(data.message || "Възникна грешка при регистрацията.");
      }
    } catch (err) {
      setError("Неуспешна връзка със сървъра.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        {isSuccess ? (
          <div className="confirmation-card">
            <div className="success-icon">✓</div>

            <h2>Почти сме готови!</h2>

            <p>Изпратихме линк за потвърждение на:</p>

            <strong>{formData.email}</strong>

            <p>
              Проверете входящата поща и папка
              <b> Spam</b>, след което активирайте профила си.
            </p>

            <Link to="/login" className="auth-btn">
              Към вход
            </Link>
          </div>
        ) : (
          <>
            <div className="auth-header">
              <div className="auth-logo">
                <FaCarSide />
              </div>

              <h2>Създай акаунт</h2>

              <p>Добре дошли в CallataMy</p>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <form className="auth-form" onSubmit={handleRegister}>
              <input
                type="text"

                name="firstName"

                placeholder="Име"

                value={formData.firstName}

                onChange={handleChange}

                autoComplete="given-name"

                required
              />

              <input
                type="text"

                name="lastName"

                placeholder="Фамилия"

                value={formData.lastName}

                onChange={handleChange}

                autoComplete="family-name"

                required
              />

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

                autoComplete="new-password"

                required
              />

              <button
                type="submit"

                className="auth-btn"

                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Създаваме профила...
                  </>
                ) : (
                  "Регистрирай се"
                )}
              </button>
            </form>

            <div className="auth-footer">
              Вече имате акаунт?
              <Link to="/login">Влезте</Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
