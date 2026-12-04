const db = require("../config/database");

async function findByEmail(email) {
    const [rows] = await db.execute(
        `SELECT id, full_name, email, password, role, status
         FROM users
         WHERE email = ?
         LIMIT 1`,
        [email]
    );

    return rows[0] || null;
}

async function listUsers() {
    const [rows] = await db.execute(
        `SELECT id, full_name, email, role, status, created_at
         FROM users
         ORDER BY created_at DESC, id DESC`
    );

    return rows;
}

async function createUser({ fullName, email, passwordHash, role, phone, location }) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();
        const [result] = await connection.execute(
            `INSERT INTO users (full_name, email, password, role)
             VALUES (?, ?, ?, ?)`,
            [fullName, email, passwordHash, role]
        );

        if (role === "farmer") {
            await connection.execute(
                `INSERT INTO farmers (user_id, full_name, phone, location)
                 VALUES (?, ?, ?, ?)`,
                [result.insertId, fullName, phone, location]
            );
        }

        await connection.commit();
        return {
            id: result.insertId,
            full_name: fullName,
            email,
            role,
            status: "active"
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

module.exports = { findByEmail, listUsers, createUser };