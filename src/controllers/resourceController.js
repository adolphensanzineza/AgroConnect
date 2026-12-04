const resourceModel = require("../models/resourceModel");
const { positiveId } = require("./recordHelpers");

function resourceValues(body) {
    const resourceName = typeof body.resource_name === "string" ? body.resource_name.trim() : "";
    const quantity = body.quantity === undefined || body.quantity === "" ? 0 : Number(body.quantity);
    const unit = typeof body.unit === "string" ? body.unit.trim() : "";

    if (!resourceName || resourceName.length > 100) {
        return { error: "Resource name is required and must be 100 characters or fewer." };
    }
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 2147483647) {
        return { error: "Resource quantity must be a whole number greater than or equal to zero." };
    }
    if (unit.length > 30) {
        return { error: "Unit must be 30 characters or fewer." };
    }
    return { values: { resourceName, quantity, unit: unit || null } };
}

async function list(req, res) {
    try {
        const records = await resourceModel.list();
        return res.json({ status: "success", records });
    } catch (error) {
        console.error("Unable to load resources:", error.message);
        return res.status(500).json({ status: "error", message: "Unable to load resources right now." });
    }
}

async function get(req, res) {
    const id = positiveId(req.params.id);
    if (!id) {
        return res.status(400).json({ status: "error", message: "Enter a valid resource ID." });
    }
    try {
        const record = await resourceModel.findById(id);
        if (!record) {
            return res.status(404).json({ status: "error", message: "The resource was not found." });
        }
        return res.json({ status: "success", record });
    } catch (error) {
        console.error("Unable to load resource:", error.message);
        return res.status(500).json({ status: "error", message: "Unable to load this resource right now." });
    }
}

async function create(req, res) {
    const parsed = resourceValues(req.body || {});
    if (parsed.error) {
        return res.status(400).json({ status: "error", message: parsed.error });
    }
    try {
        const id = await resourceModel.create(parsed.values);
        return res.status(201).json({ status: "success", id });
    } catch (error) {
        console.error("Unable to create resource:", error.message);
        return res.status(500).json({ status: "error", message: "Unable to save this resource right now." });
    }
}

async function update(req, res) {
    const id = positiveId(req.params.id);
    const parsed = resourceValues(req.body || {});
    if (!id) {
        return res.status(400).json({ status: "error", message: "Enter a valid resource ID." });
    }
    if (parsed.error) {
        return res.status(400).json({ status: "error", message: parsed.error });
    }
    try {
        const record = await resourceModel.findById(id);
        if (!record) {
            return res.status(404).json({ status: "error", message: "The resource was not found." });
        }
        await resourceModel.update(id, parsed.values);
        return res.json({ status: "success", message: "Resource updated." });
    } catch (error) {
        console.error("Unable to update resource:", error.message);
        return res.status(500).json({ status: "error", message: "Unable to update this resource right now." });
    }
}

async function remove(req, res) {
    const id = positiveId(req.params.id);
    if (!id) {
        return res.status(400).json({ status: "error", message: "Enter a valid resource ID." });
    }
    try {
        const record = await resourceModel.findById(id);
        if (!record) {
            return res.status(404).json({ status: "error", message: "The resource was not found." });
        }
        await resourceModel.remove(id);
        return res.json({ status: "success", message: "Resource deleted." });
    } catch (error) {
        console.error("Unable to delete resource:", error.message);
        return res.status(500).json({ status: "error", message: "Unable to delete this resource right now." });
    }
}

module.exports = { list, get, create, update, remove };