import "dotenv/config";
import { createApp } from "./app.js";
import { pool } from "./db.js";

const JWT_SECRET_MIN_LENGTH = 32;
if (typeof process.env.JWT_SECRET !== "string" || process.env.JWT_SECRET.length < JWT_SECRET_MIN_LENGTH) {
    console.error("JWT_SECRET is missing or too short (minimum 32 characters). The API will not start.");
    process.exit(1);
}

const port = Number(process.env.PORT ?? 3001);
try {
    await pool.query("SELECT 1");
    createApp(pool).listen(port, () => {
        console.log("RiderVault API listening at http://localhost:" + port);
    });
} catch (error) {
    console.error("Could not connect to MariaDB. Start Docker Compose and check backend/.env.", error.message);
    process.exitCode = 1;
    await pool.end();
}
