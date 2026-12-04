const bcrypt = require("bcrypt");
const db = require("../src/config/database");

async function createAdmin() {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const fullName = process.env.ADMIN_NAME?.trim() || "AgroConnect Administrator";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Set ADMIN_EMAIL to a valid email address before running this script.");
    }

    if (!password || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
        throw new Error("Set ADMIN_PASSWORD to 8-72 bytes before running this script.");
    }

    if (!fullName || fullName.length > 150) {
        throw new Error("ADMIN_NAME must be between 1 and 150 characters.");
    }

    const [rows] = await db.execute(
        "SELECT id, role, status FROM users WHERE email = ? LIMIT 1",
        [email]
    );
    const passwordHash = await bcrypt.hash(password, 12);

    if (rows[0]) {
        if (rows[0].role !== "admin") {
            throw new Error("That email already belongs to a non-admin account; refusing to promote it.");
        }

        await db.execute("UPDATE users SET password = ? WHERE id = ?", [passwordHash, rows[0].id]);
        console.log(`Administrator password updated for ${email}. Account status remains ${rows[0].status}.`);
        return;
    }

    await db.execute(
        `INSERT INTO users (full_name, email, password, role, status)
         VALUES (?, ?, ?, 'admin', 'active')`,
        [fullName, email, passwordHash]
    );
    console.log(`Active administrator created for ${email}.`);
}

createAdmin()
    .catch((error) => {
        console.error("Admin setup failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await db.end();
    });