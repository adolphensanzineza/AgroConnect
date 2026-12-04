const db = require("../config/database");

async function list() {
    const [rows] = await db.execute(
        `SELECT f.id, f.user_id, f.full_name, f.phone, f.location, f.created_at, u.email
         FROM farmers f
         LEFT JOIN users u ON u.id = f.user_id
         ORDER BY f.created_at DESC, f.id DESC`
    );
    return rows;
}

async function findById(id) {
    const [rows] = await db.execute(
        `SELECT f.id, f.user_id, f.full_name, f.phone, f.location, f.created_at, u.email
         FROM farmers f
         LEFT JOIN users u ON u.id = f.user_id
         WHERE f.id = ?
         LIMIT 1`,
        [id]
    );
    return rows[0] || null;
}

async function findByUserId(userId) {
    const [rows] = await db.execute(
        `SELECT f.id, f.user_id, f.full_name, f.phone, f.location, f.created_at, u.email
         FROM farmers f
         LEFT JOIN users u ON u.id = f.user_id
         WHERE f.user_id = ?
         LIMIT 1`,
        [userId]
    );
    return rows[0] || null;
}

async function create({ userId = null, fullName, phone, location }) {
    const [result] = await db.execute(
        `INSERT INTO farmers (user_id, full_name, phone, location)
         VALUES (?, ?, ?, ?)`,
        [userId, fullName, phone, location]
    );
    return result.insertId;
}

async function update(id, { fullName, phone, location }) {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const [farmers] = await connection.execute(
            "SELECT user_id FROM farmers WHERE id = ? LIMIT 1",
            [id]
        );
        if (!farmers[0]) {
            await connection.rollback();
            return false;
        }

        await connection.execute(
            `UPDATE farmers
             SET full_name = ?, phone = ?, location = ?
             WHERE id = ?`,
            [fullName, phone, location, id]
        );
        if (farmers[0].user_id) {
            await connection.execute(
                "UPDATE users SET full_name = ? WHERE id = ?",
                [fullName, farmers[0].user_id]
            );
        }
        await connection.commit();
        return true;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

module.exports = { list, findById, findByUserId, create, update };