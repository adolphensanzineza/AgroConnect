const db = require("../config/database");

async function list() {
    const [rows] = await db.execute(
        `SELECT p.id, p.crop_name, p.quantity, p.harvest_date, p.unit, p.farmer_id,
                f.full_name AS farmer_name
         FROM production p
         LEFT JOIN farmers f ON f.id = p.farmer_id
         ORDER BY p.harvest_date DESC, p.id DESC`
    );
    return rows;
}

async function listByFarmer(farmerId) {
    const [rows] = await db.execute(
        `SELECT p.id, p.crop_name, p.quantity, p.harvest_date, p.unit, p.farmer_id,
                f.full_name AS farmer_name
         FROM production p
         LEFT JOIN farmers f ON f.id = p.farmer_id
         WHERE p.farmer_id = ?
         ORDER BY p.harvest_date DESC, p.id DESC`,
        [farmerId]
    );
    return rows;
}

async function findById(id) {
    const [rows] = await db.execute(
        `SELECT p.id, p.crop_name, p.quantity, p.harvest_date, p.unit, p.farmer_id,
                f.full_name AS farmer_name
         FROM production p
         LEFT JOIN farmers f ON f.id = p.farmer_id
         WHERE p.id = ?
         LIMIT 1`,
        [id]
    );
    return rows[0] || null;
}

async function create({ cropName, quantity, harvestDate = null, unit = "kg", farmerId = null }) {
    const [result] = await db.execute(
        `INSERT INTO production (crop_name, quantity, harvest_date, unit, farmer_id)
         VALUES (?, ?, ?, ?, ?)`,
        [cropName, quantity, harvestDate, unit, farmerId]
    );
    return result.insertId;
}

async function update(id, { cropName, quantity, harvestDate = null, unit = "kg", farmerId = null }) {
    const [result] = await db.execute(
        `UPDATE production
         SET crop_name = ?, quantity = ?, harvest_date = ?, unit = ?, farmer_id = ?
         WHERE id = ?`,
        [cropName, quantity, harvestDate, unit, farmerId, id]
    );
    return result.affectedRows > 0;
}

async function remove(id) {
    const [result] = await db.execute("DELETE FROM production WHERE id = ?", [id]);
    return result.affectedRows > 0;
}

module.exports = { list, listByFarmer, findById, create, update, remove };