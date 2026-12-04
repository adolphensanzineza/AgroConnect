const db = require("../config/database");

async function list() {
    const [rows] = await db.execute(
        `SELECT c.id, c.crop_name, c.planting_date, c.farm_location, c.status, c.farmer_id,
                f.full_name AS farmer_name
         FROM crops c
         LEFT JOIN farmers f ON f.id = c.farmer_id
         ORDER BY c.planting_date DESC, c.id DESC`
    );
    return rows;
}

async function listByFarmer(farmerId) {
    const [rows] = await db.execute(
        `SELECT c.id, c.crop_name, c.planting_date, c.farm_location, c.status, c.farmer_id,
                f.full_name AS farmer_name
         FROM crops c
         LEFT JOIN farmers f ON f.id = c.farmer_id
         WHERE c.farmer_id = ?
         ORDER BY c.planting_date DESC, c.id DESC`,
        [farmerId]
    );
    return rows;
}

async function findById(id) {
    const [rows] = await db.execute(
        `SELECT c.id, c.crop_name, c.planting_date, c.farm_location, c.status, c.farmer_id,
                f.full_name AS farmer_name
         FROM crops c
         LEFT JOIN farmers f ON f.id = c.farmer_id
         WHERE c.id = ?
         LIMIT 1`,
        [id]
    );
    return rows[0] || null;
}

async function create({ cropName, plantingDate = null, farmLocation = null, status = "Growing", farmerId = null }) {
    const [result] = await db.execute(
        `INSERT INTO crops (crop_name, planting_date, farm_location, status, farmer_id)
         VALUES (?, ?, ?, ?, ?)`,
        [cropName, plantingDate, farmLocation, status, farmerId]
    );
    return result.insertId;
}

async function update(id, { cropName, plantingDate = null, farmLocation = null, status, farmerId = null }) {
    const [result] = await db.execute(
        `UPDATE crops
         SET crop_name = ?, planting_date = ?, farm_location = ?, status = ?, farmer_id = ?
         WHERE id = ?`,
        [cropName, plantingDate, farmLocation, status, farmerId, id]
    );
    return result.affectedRows > 0;
}

async function remove(id) {
    const [result] = await db.execute("DELETE FROM crops WHERE id = ?", [id]);
    return result.affectedRows > 0;
}

module.exports = { list, listByFarmer, findById, create, update, remove };