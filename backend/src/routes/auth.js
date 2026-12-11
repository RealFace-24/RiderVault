import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { requireAuth } from "../middleware/auth.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72;
const BCRYPT_COST = 10;
const INVALID_CREDENTIALS = "Email or password is incorrect.";
// A real cost-10 bcrypt hash keeps unknown-email logins on the same comparison path.
const DUMMY_PASSWORD_HASH = "$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC";

function userPublic(user) {
    return { id: user.id, nume: user.nume, email: user.email };
}

function createToken(user) {
    return jwt.sign(
        { email: user.email },
        process.env.JWT_SECRET,
        { subject: String(user.id), expiresIn: process.env.JWT_EXPIRES_IN || "2h" }
    );
}

export function createAuthRouter(db) {
    const router = Router();

    router.post("/register", async (req, res) => {
        const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
        const nume = typeof body.nume === "string" ? body.nume.trim() : "";
        const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
        const parola = typeof body.parola === "string" ? body.parola : "";

        if (!nume) return res.status(400).json({ error: "Name is required." });
        if (nume.length > 100) return res.status(400).json({ error: "Name must be 100 characters or fewer." });
        if (email.length > 255 || !EMAIL_RE.test(email)) return res.status(400).json({ error: "Invalid email address." });
        if (parola.length < PASSWORD_MIN_LENGTH) {
            return res.status(400).json({ error: "Password must be at least 8 characters long." });
        }
        if (Buffer.byteLength(parola, "utf8") > PASSWORD_MAX_BYTES) {
            return res.status(400).json({ error: "Password must be 72 bytes or fewer." });
        }

        const parolaHash = await bcrypt.hash(parola, BCRYPT_COST);
        try {
            const [result] = await db.execute(
                "INSERT INTO users (nume, email, parola_hash) VALUES (?, ?, ?)",
                [nume, email, parolaHash]
            );
            const user = { id: result.insertId, nume, email };
            return res.status(201).json({ token: createToken(user), user: userPublic(user) });
        } catch (error) {
            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({ error: "An account with this email already exists." });
            }
            throw error;
        }
    });

    router.post("/login", async (req, res) => {
        const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
        const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
        const parola = typeof body.parola === "string" ? body.parola : "";
        const [rows] = await db.execute(
            "SELECT id, nume, email, parola_hash FROM users WHERE email = ? LIMIT 1",
            [email]
        );
        const user = rows[0];
        const matches = await bcrypt.compare(parola, user?.parola_hash ?? DUMMY_PASSWORD_HASH);
        if (!user || !matches) {
            return res.status(401).json({ error: INVALID_CREDENTIALS });
        }
        return res.json({ token: createToken(user), user: userPublic(user) });
    });

    router.get("/me", requireAuth, async (req, res) => {
        const [rows] = await db.execute(
            "SELECT id, nume, email FROM users WHERE id = ? LIMIT 1",
            [req.user.id]
        );
        if (!rows.length) return res.status(401).json({ error: "The account no longer exists." });
        return res.json(userPublic(rows[0]));
    });

    return router;
}
