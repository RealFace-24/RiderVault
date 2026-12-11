import express from "express";
import cors from "cors";
import { createAuthRouter } from "./routes/auth.js";
import { createEchipamenteRouter } from "./routes/echipamente.js";
import { createCategoriiRouter } from "./routes/categorii.js";
import { requireAuth } from "./middleware/auth.js";

export function createApp(db) {
    const app = express();
    app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:5173" }));
    app.use(express.json({ limit: "100kb" }));
    app.get("/", (_req, res) => res.json({ name: "RiderVault API", status: "ok" }));
    app.get("/health", async (_req, res) => {
        await db.query("SELECT 1");
        return res.json({ status: "ok" });
    });
    app.use("/auth", createAuthRouter(db));
    app.use("/categorii", createCategoriiRouter(db));
    app.use("/echipamente", requireAuth, createEchipamenteRouter(db));
    app.use((_req, res) => res.status(404).json({ error: "Route not found." }));
    app.use((error, _req, res, _next) => {
        if (error instanceof SyntaxError && "body" in error) return res.status(400).json({ error: "Request body must be valid JSON." });
        if (error.code === "ER_NO_REFERENCED_ROW_2") return res.status(400).json({ error: "The selected category does not exist." });
        console.error(error);
        return res.status(500).json({ error: "Internal server error." });
    });
    return app;
}
