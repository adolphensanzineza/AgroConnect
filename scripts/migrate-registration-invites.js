const fs = require("node:fs");
const path = require("node:path");
const db = require("../src/config/database");

async function migrate() {
    const migrationPath = path.join(__dirname, "../database/migrations/001_registration_invites.sql");
    const migration = fs.readFileSync(migrationPath, "utf8");
    await db.query(migration);
    console.log("Registration invitation table is ready.");
}

migrate()
    .catch((error) => {
        console.error("Database migration failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await db.end();
    });
