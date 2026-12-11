import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

const PASSWORD_MIN_LENGTH = 8;

export default function RegisterPage() {
    const { user, register } = useAuth();
    const navigate = useNavigate();
    const [nume, setNume] = useState("");
    const [email, setEmail] = useState("");
    const [parola, setParola] = useState("");
    const [confirmare, setConfirmare] = useState("");
    const [eroare, setEroare] = useState("");
    const [trimite, setTrimite] = useState(false);

    if (user) return <Navigate to="/" replace state={null} />;

    function validate() {
        if (!nume.trim()) return "Name is required.";
        if (nume.trim().length > 100) return "Name must be 100 characters or fewer.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Enter a valid email address.";
        if (parola.length < PASSWORD_MIN_LENGTH) return "Password must be at least 8 characters long.";
        if (new TextEncoder().encode(parola).length > 72) return "Password must be 72 bytes or fewer.";
        if (parola !== confirmare) return "Passwords do not match.";
        return "";
    }

    async function handleSubmit(event) {
        event.preventDefault();
        const message = validate();
        if (message) {
            setEroare(message);
            return;
        }
        setEroare("");
        setTrimite(true);
        try {
            await register(nume.trim(), email.trim(), parola);
            navigate("/", { replace: true, state: null });
        } catch (error) {
            setEroare(error.message);
        } finally {
            setTrimite(false);
        }
    }

    return (
        <section className={`panel ${styles.wrap}`}>
            <span className={styles.eyebrow}>JOIN THE RIDERVAULT COMMUNITY</span>
            <h1>Create an account</h1>
            <p className={styles.intro}>Your inventory stays private to your account.</p>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <label>
                    Name
                    <input
                        type="text"
                        value={nume}
                        onChange={(event) => setNume(event.target.value)}
                        autoComplete="name"
                        data-testid="register-name"
                    />
                </label>
                <label>
                    Email
                    <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        autoComplete="email"
                        data-testid="register-email"
                    />
                </label>
                <label>
                    Password
                    <input
                        type="password"
                        value={parola}
                        onChange={(event) => setParola(event.target.value)}
                        autoComplete="new-password"
                        data-testid="register-password"
                    />
                </label>
                <label>
                    Confirm password
                    <input
                        type="password"
                        value={confirmare}
                        onChange={(event) => setConfirmare(event.target.value)}
                        autoComplete="new-password"
                        data-testid="register-confirm-password"
                    />
                </label>
                {eroare && <p className="error" role="alert" data-testid="register-error">{eroare}</p>}
                <button type="submit" className="btn" disabled={trimite} data-testid="register-submit">
                    {trimite ? "Creating account..." : "Create account"}
                </button>
            </form>
            <p className={styles.alt}>Already have an account? <Link to="/login">Sign in</Link></p>
        </section>
    );
}
