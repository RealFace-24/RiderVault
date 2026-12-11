import { createContext, useCallback, useContext, useEffect, useState } from "react";
import * as api from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [verificare, setVerificare] = useState(() => Boolean(api.getToken()));

    const logout = useCallback(() => {
        api.setToken(null);
        setUser(null);
        setVerificare(false);
    }, []);

    useEffect(() => {
        let active = true;
        api.setUnauthorizedHandler(logout);
        if (!api.getToken()) {
            return () => {
                active = false;
                api.setUnauthorizedHandler(null);
            };
        }
        api.fetchMe()
            .then((currentUser) => {
                if (active) setUser(currentUser);
            })
            .catch(() => {
                if (active) logout();
            })
            .finally(() => {
                if (active) setVerificare(false);
            });
        return () => {
            active = false;
            api.setUnauthorizedHandler(null);
        };
    }, [logout]);

    async function login(email, parola) {
        const result = await api.login(email, parola);
        api.setToken(result.token);
        setUser(result.user);
        return result.user;
    }

    async function register(nume, email, parola) {
        const result = await api.register(nume, email, parola);
        api.setToken(result.token);
        setUser(result.user);
        return result.user;
    }

    return (
        <AuthContext.Provider value={{ user, verificare, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside AuthProvider.");
    return context;
}
