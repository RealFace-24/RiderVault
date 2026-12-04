import { Router } from "express";

export function createCategoriiRouter(db) {
    const router = Router();
    router.get("/", async (_req, res) => {
        const [rows] = await db.execute("SELECT id, slug, nume FROM categorii ORDER BY nume");
        return res.json(rows);
    });
    return router;
}
