// All HTTP requests stay here; components do not call fetch directly.
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";
const TOKEN_KEY = "ridervault_token";
let onUnauthorized = () => {};

export function getToken() {
    return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
}

export function setUnauthorizedHandler(handler) {
    onUnauthorized = typeof handler === "function" ? handler : () => {};
}

async function request(path, options = {}) {
    const token = getToken();
    const res = await fetch(API_URL + path, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: "Bearer " + token } : {}),
            ...options.headers,
        },
    });
    if (!res.ok) {
        let body = {};
        try {
            body = await res.json();
        } catch {
            // Keep the status-based fallback for non-JSON responses.
        }
        if (res.status === 401 && token && !path.startsWith("/auth/")) {
            onUnauthorized();
        }
        throw new Error(body.error || "Server error: " + res.status);
    }
    return res.status === 204 ? null : res.json();
}

export function login(email, parola) {
    return request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, parola }),
    });
}

export function register(nume, email, parola) {
    return request("/auth/register", {
        method: "POST",
        body: JSON.stringify({ nume, email, parola }),
    });
}

export function fetchMe() {
    return request("/auth/me");
}

export function fetchEchipamente() {
    return request("/echipamente");
}

export function createEchipament(echipament) {
    return request("/echipamente", {
        method: "POST",
        body: JSON.stringify(echipament),
    });
}

export function updateEchipament(id, changes) {
    return request("/echipamente/" + id, {
        method: "PATCH",
        body: JSON.stringify(changes),
    });
}

export function deleteEchipament(id) {
    return request("/echipamente/" + id, { method: "DELETE" });
}

export function fetchEchipament(id) {
    return request("/echipamente/" + id);
}
