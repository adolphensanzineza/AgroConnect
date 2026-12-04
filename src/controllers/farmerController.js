const farmerModel = require("../models/farmerModel");
const { positiveId } = require("./recordHelpers");

function profileValues(body) {
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const location = typeof body.location === "string" ? body.location.trim() : "";

    if (!fullName || fullName.length > 150) {
        return { error: "Full name is required and must be 150 characters or fewer." };
    }
    if (!phone || phone.length > 20) {
        return { error: "Phone number is required and must be 20 characters or fewer." };
    }
    if (!location || location.length > 150) {
        return { error: "Farm location is required and must be 150 characters or fewer." };
    }
    return { values: { fullName, phone, location } };
}

async function getMine(req, res) {
    try {
        const farmer = await farmerModel.findByUserId(req.user.id);
        if (!farmer) {
            return res.status(404).json({ status: "error", message: "Your farmer profile is not set up yet." });
        }
        return res.json({ status: "success", farmer });
    } catch (error) {
        console.error("Unable to load farmer profile:", error.message);
        return res.status(500).json({ status: "error", message: "Unable to load your farm profile right now." });
    }
}

async function list(req, res) {
    try {
        const farmers = await farmerModel.list();
        return res.json({ status: "success", records: farmers });
    } catch (error) {
        console.error("Unable to load farmer profiles:", error.message);
        return res.status(500).json({ status: "error", message: "Unable to load farmer profiles right now." });
    }
}

async function updateProfile(req, res, farmerId) {
    const parsed = profileValues(req.body || {});
    if (parsed.error) {
        return res.status(400).json({ status: "error", message: parsed.error });
    }

    try {
        const updated = await farmerModel.update(farmerId, parsed.values);
        if (!updated) {
            return res.status(404).json({ status: "error", message: "The farmer profile was not found." });
        }
        return res.json({ status: "success", message: "Farm profile updated." });
    } catch (error) {
        console.error("Unable to update farmer profile:", error.message);
        return res.status(500).json({ status: "error", message: "Unable to update this farm profile right now." });
    }
}

async function updateMine(req, res) {
    try {
        const farmer = await farmerModel.findByUserId(req.user.id);
        if (!farmer) {
            return res.status(404).json({ status: "error", message: "Your farmer profile is not set up yet." });
        }
        return updateProfile(req, res, farmer.id);
    } catch (error) {
        console.error("Unable to update farmer profile:", error.message);
        return res.status(500).json({ status: "error", message: "Unable to update your farm profile right now." });
    }
}

async function update(req, res) {
    const id = positiveId(req.params.id);
    if (!id) {
        return res.status(400).json({ status: "error", message: "Enter a valid farmer ID." });
    }
    return updateProfile(req, res, id);
}

module.exports = { getMine, list, updateMine, update };