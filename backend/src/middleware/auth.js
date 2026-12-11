import jwt from "jsonwebtoken";

function unauthorized(res, message = "Authentication required.") {
    return res.status(401).json({ error: message });
}

export function requireAuth(req, res, next) {
    const header = req.headers.authorization ?? "";
    const parts = header.trim().split(/\s+/);
    if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
        return unauthorized(res);
    }

    try {
        const payload = jwt.verify(parts[1], process.env.JWT_SECRET);
        const id = Number(payload.sub);
        if (!Number.isSafeInteger(id) || id < 1) {
            return unauthorized(res, "Invalid or expired token.");
        }
        req.user = {
            id,
            email: typeof payload.email === "string" ? payload.email : "",
        };
        return next();
    } catch {
        return unauthorized(res, "Invalid or expired token.");
    }
}
