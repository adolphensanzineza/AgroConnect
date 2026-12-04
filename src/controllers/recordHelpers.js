const farmerModel = require("../models/farmerModel");

function positiveId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function dateValue(value) {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return undefined;
    }

    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
        ? value
        : undefined;
}

async function farmerIdForRequest(req, body) {
    if (req.user.role === "farmer") {
        const farmer = await farmerModel.findByUserId(req.user.id);
        return farmer ? { farmerId: farmer.id } : { error: "Your farmer profile is not set up yet." };
    }

    if (body.farmer_id === undefined || body.farmer_id === null || body.farmer_id === "") {
        return { farmerId: null };
    }

    const farmerId = positiveId(body.farmer_id);
    if (!farmerId) {
        return { error: "Choose a valid farmer." };
    }

    const farmer = await farmerModel.findById(farmerId);
    return farmer ? { farmerId } : { error: "The selected farmer was not found." };
}

async function findAccessibleRecord(req, res, model, rawId) {
    const id = positiveId(rawId);
    if (!id) {
        res.status(400).json({ status: "error", message: "Enter a valid record ID." });
        return null;
    }

    const record = await model.findById(id);
    if (!record) {
        res.status(404).json({ status: "error", message: "The requested record was not found." });
        return null;
    }

    if (req.user.role === "farmer") {
        const farmer = await farmerModel.findByUserId(req.user.id);
        if (!farmer || Number(record.farmer_id) !== Number(farmer.id)) {
            res.status(403).json({ status: "error", message: "You can only manage records on your own farm." });
            return null;
        }
    }

    return record;
}

module.exports = { dateValue, farmerIdForRequest, findAccessibleRecord, positiveId };
