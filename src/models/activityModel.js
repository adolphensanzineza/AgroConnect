const db = require("../config/database");

async function list() {
    const [rows] = await db.execute(
        `SELECT a.id, a.activity_name, a.activity_date, a.description, a.farmer_id,
                f.full_name AS farmer_name
         FROM activities a
         LEFT JOIN farmers f ON f.id = a.farmer_id
         ORDER BY a.activity_date DESC, a.id DESC`
    );
    return rows;
}

async function listByFarmer(farmerId) {
    const [rows] = await db.execute(
        `SELECT a.id, a.activity_name, a.activity_date, a.description, a.farmer_id,
                f.full_name AS farmer_name
         FROM activities a
         LEFT JOIN farmers f ON f.id = a.farmer_id
         WHERE a.farmer_id = ?
         ORDER BY a.activity_date DESC, a.id DESC`,
        [farmerId]
    );
    return rows;
}

async function findById(id) {
    const [rows] = await db.execute(
        `SELECT a.id, a.activity_name, a.activity_date, a.description, a.farmer_id,
                f.full_name AS farmer_name
         FROM activities a
         LEFT JOIN farmers f ON f.id = a.farmer_id
         WHERE a.id = ?
         LIMIT 1`,
        [id]
    );
    return rows[0] || null;
}

async function create({ activityName, activityDate = null, description = null, farmerId = null }) {
    const [result] = await db.execute(
        `INSERT INTO activities (activity_name, activity_date, description, farmer_id)
         VALUES (?, ?, ?, ?)`,
        [activityName, activityDate, description, farmerId]
    );
    return result.insertId;
}

async function update(id, { activityName, activityDate = null, description = null, farmerId = null }) {
    const [result] = await db.execute(
        `UPDATE activities
         SET activity_name = ?, activity_date = ?, description = ?, farmer_id = ?
         WHERE id = ?`,
        [activityName, activityDate, description, farmerId, id]
    );
    return result.affectedRows > 0;
}

async function remove(id) {
    const [result] = await db.execute("DELETE FROM activities WHERE id = ?", [id]);
    return result.affectedRows > 0;
}

module.exports = { list, listByFarmer, findById, create, update, remove };