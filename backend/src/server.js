import "dotenv/config";
import { createApp } from "./app.js";
import { pool } from "./db.js";

const port = Number(process.env.PORT ?? 3001);

try {
    await pool.query("SELECT 1");
    createApp(pool).listen(port, () => {
        console.log(`RiderVault API listening at http://localhost:${port}`);
    });
} catch (error) {
    console.error("Could not connect to MariaDB. Start Docker Compose and check backend/.env.", error.message);
    process.exitCode = 1;
    await pool.end();
}
