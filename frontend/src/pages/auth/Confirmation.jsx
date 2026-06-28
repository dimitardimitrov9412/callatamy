import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "./Auth.css";


export default function Confirmation() {

    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");
    const [status, setStatus] = useState("loading");
    const executed = useRef(false);

    useEffect(() => {
        if (!token) {
            setStatus("error");

            return;
        }

        // Защита от двойно изпълнение при React StrictMode
        if (executed.current) {
            return;
        }

        executed.current = true;

        fetch(
            `http://localhost:5000/api/auth/verify?token=${token}`
        )
            .then(async (res) => {
                const data = await res.json();

                if (res.ok) {
                    setTimeout(() => {
                        setStatus("success");
                    }, 1000);
                } else {
                    setStatus("error");
                }
            })
            .catch((error) => {
                console.error(
                    "Confirmation error:",
                    error
                );
                setStatus("error");
            });
    }, [token]);

    return (
        <section className="auth-page">
            <div className="auth-card confirmation-card">
                {/* LOADING */}

                {status === "loading" && (
                    <>
                        <span className="spinner large"></span>

                        <h2>
                            Проверяваме профила...
                        </h2>

                        <p>
                            Моля, изчакайте.
                        </p>
                    </>
                )}

                {/* SUCCESS */}

                {status === "success" && (

                    <>

                        <div className="success-icon">

                            ✓

                        </div>

                        <h2>
                            Профилът е активиран!
                        </h2>
                        <p>

                            Вашият имейл беше успешно потвърден.
                            Вече можете да използвате системата.

                        </p>

                        <Link
                            to="/login"
                            className="auth-btn"
                        >

                            Към вход

                        </Link>
                    </>
                )}

                {/* ERROR */}

                {status === "error" && (
                    <>
                        <div className="error-icon">!</div>

                        <h2>
                            Невалиден линк
                        </h2>

                        <p>
                            Линкът за потвърждение е невалиден,
                            изтекъл или вече е използван.
                        </p>

                        <Link
                            to="/register"
                            className="auth-btn"
                        >

                            Нова регистрация
                        </Link>
                    </>
                )}
            </div>
        </section>
    );
}