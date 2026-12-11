import { Router } from "express";
import { validateProduct } from "../validation.js";

const PRODUCT_SELECT = `
    SELECT e.id, e.denumire, e.in_stoc AS inStoc, e.stil, e.cantitate,
           e.pret, e.created_at AS createdAt,
           c.slug AS categorie, c.nume AS categorieNume
    FROM echipamente e
    LEFT JOIN categorii c ON c.id = e.categorie_id`;

async function findCategoryId(db, slug) {
    if (slug == null) return null;
    const [rows] = await db.execute("SELECT id FROM categorii WHERE slug = ?", [slug]);
    return rows[0]?.id ?? undefined;
}

function mapProduct(row) {
    return { ...row, inStoc: Boolean(row.inStoc), pret: Number(row.pret) };
}

export function createEchipamenteRouter(db) {
    const router = Router();

    router.get("/", async (req, res) => {
        const [rows] = await db.execute(
            PRODUCT_SELECT + " WHERE e.user_id = ? ORDER BY e.id",
            [req.user.id]
        );
        return res.json(rows.map(mapProduct));
    });

    router.get("/:id", async (req, res) => {
        const [rows] = await db.execute(
            PRODUCT_SELECT + " WHERE e.id = ? AND e.user_id = ?",
            [req.params.id, req.user.id]
        );
        if (!rows.length) return res.status(404).json({ error: "Product not found." });
        return res.json(mapProduct(rows[0]));
    });

    router.post("/", async (req, res) => {
        const { errors, data } = validateProduct(req.body);
        if (Object.keys(errors).length) {
            return res.status(400).json({ error: "Invalid product data.", details: errors });
        }
        const categorieId = await findCategoryId(db, data.categorie);
        if (categorieId === undefined) return res.status(400).json({ error: "Choose a valid product category." });
        const [result] = await db.execute(
            "INSERT INTO echipamente (user_id, categorie_id, denumire, in_stoc, stil, cantitate, pret) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [req.user.id, categorieId, data.denumire, data.inStoc, data.stil, data.cantitate, data.pret]
        );
        const [rows] = await db.execute(
            PRODUCT_SELECT + " WHERE e.id = ? AND e.user_id = ?",
            [result.insertId, req.user.id]
        );
        return res.status(201).json(mapProduct(rows[0]));
    });

    router.patch("/:id", async (req, res) => {
        const [existing] = await db.execute(
            "SELECT id FROM echipamente WHERE id = ? AND user_id = ?",
            [req.params.id, req.user.id]
        );
        if (!existing.length) return res.status(404).json({ error: "Product not found." });
        if (req.body && Object.hasOwn(req.body, "id")) {
            return res.status(400).json({ error: "Product ID cannot be changed." });
        }

        const { errors, data } = validateProduct(req.body, { partial: true });
        if (Object.keys(errors).length) {
            return res.status(400).json({ error: "Invalid product data.", details: errors });
        }
        const columns = {
            denumire: "denumire",
            inStoc: "in_stoc",
            stil: "stil",
            cantitate: "cantitate",
            pret: "pret",
        };
        const assignments = [];
        const values = [];
        for (const [field, column] of Object.entries(columns)) {
            if (Object.hasOwn(data, field)) {
                assignments.push(column + " = ?");
                values.push(data[field]);
            }
        }
        if (Object.hasOwn(data, "categorie")) {
            const categorieId = await findCategoryId(db, data.categorie);
            if (categorieId === undefined) return res.status(400).json({ error: "Choose a valid product category." });
            assignments.push("categorie_id = ?");
            values.push(categorieId);
        }
        if (!assignments.length) return res.status(400).json({ error: "No valid fields to update." });

        values.push(req.params.id, req.user.id);
        await db.execute(
            "UPDATE echipamente SET " + assignments.join(", ") + " WHERE id = ? AND user_id = ?",
            values
        );
        const [rows] = await db.execute(
            PRODUCT_SELECT + " WHERE e.id = ? AND e.user_id = ?",
            [req.params.id, req.user.id]
        );
        return res.json(mapProduct(rows[0]));
    });

    router.delete("/:id", async (req, res) => {
        const [result] = await db.execute(
            "DELETE FROM echipamente WHERE id = ? AND user_id = ?",
            [req.params.id, req.user.id]
        );
        if (!result.affectedRows) return res.status(404).json({ error: "Product not found." });
        return res.status(204).end();
    });

    return router;
}
