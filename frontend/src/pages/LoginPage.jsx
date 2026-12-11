import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

export default function LoginPage() {
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState("");
    const [parola, setParola] = useState("");
    const [eroare, setEroare] = useState("");
    const [trimite, setTrimite] = useState(false);
    const destinatie = location.state?.from?.pathname || "/";

    if (user) return <Navigate to={destinatie} replace state={null} />;

    async function handleSubmit(event) {
        event.preventDefault();
        setEroare("");
        if (!email.trim() || !parola) {
            setEroare("Enter your email and password.");
            return;
        }
        setTrimite(true);
        try {
            await login(email.trim(), parola);
            navigate(destinatie, { replace: true, state: null });
        } catch (error) {
            setEroare(error.message);
        } finally {
            setTrimite(false);
        }
    }

    return (
        <section className={`panel ${styles.wrap}`}>
            <span className={styles.eyebrow}>YOUR RIDERVAULT ACCOUNT</span>
            <h1>Sign in</h1>
            <p className={styles.intro}>Sign in to manage your motorcycle gear inventory.</p>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <label>
                    Email
                    <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        autoComplete="email"
                        data-testid="login-email"
                    />
                </label>
                <label>
                    Password
                    <input
                        type="password"
                        value={parola}
                        onChange={(event) => setParola(event.target.value)}
                        autoComplete="current-password"
                        data-testid="login-password"
                    />
                </label>
                {eroare && <p className="error" role="alert" data-testid="login-error">{eroare}</p>}
                <button type="submit" className="btn" disabled={trimite} data-testid="login-submit">
                    {trimite ? "Signing in..." : "Sign in"}
                </button>
            </form>
            <p className={styles.alt}>New to RiderVault? <Link to="/register">Create an account</Link></p>
            <div className={styles.demo}>
                <strong>Demo accounts</strong>
                <span>Ana: ana@ridervault.local / parola123</span>
                <span>Bogdan: bogdan@ridervault.local / parola123</span>
            </div>
        </section>
    );
}
