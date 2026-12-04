const db = require("../config/database");

async function list() {
    const [rows] = await db.execute(
        `SELECT id, resource_name, quantity, unit, created_at
         FROM resources
         ORDER BY created_at DESC, id DESC`
    );
    return rows;
}

async function findById(id) {
    const [rows] = await db.execute(
        `SELECT id, resource_name, quantity, unit, created_at
         FROM resources
         WHERE id = ?
         LIMIT 1`,
        [id]
    );
    return rows[0] || null;
}

async function create({ resourceName, quantity = 0, unit = null }) {
    const [result] = await db.execute(
        `INSERT INTO resources (resource_name, quantity, unit)
         VALUES (?, ?, ?)`,
        [resourceName, quantity, unit]
    );
    return result.insertId;
}

async function update(id, { resourceName, quantity, unit = null }) {
    const [result] = await db.execute(
        `UPDATE resources
         SET resource_name = ?, quantity = ?, unit = ?
         WHERE id = ?`,
        [resourceName, quantity, unit, id]
    );
    return result.affectedRows > 0;
}

async function remove(id) {
    const [result] = await db.execute("DELETE FROM resources WHERE id = ?", [id]);
    return result.affectedRows > 0;
}

module.exports = { list, findById, create, update, remove };