const farmerModel = require("../models/farmerModel");
const { farmerIdForRequest, findAccessibleRecord } = require("./recordHelpers");

function createRecordController({ name, model, parse }) {
    async function list(req, res) {
        try {
            const farmer = req.user.role === "farmer" ? await farmerModel.findByUserId(req.user.id) : null;
            if (req.user.role === "farmer" && !farmer) {
                return res.status(404).json({ status: "error", message: "Your farmer profile is not set up yet." });
            }

            const records = farmer ? await model.listByFarmer(farmer.id) : await model.list();
            return res.json({ status: "success", records });
        } catch (error) {
            console.error(`Unable to load ${name}:`, error.message);
            return res.status(500).json({ status: "error", message: `Unable to load ${name} right now.` });
        }
    }

    async function get(req, res) {
        try {
            const record = await findAccessibleRecord(req, res, model, req.params.id);
            if (!record) return;
            return res.json({ status: "success", record });
        } catch (error) {
            console.error(`Unable to load ${name}:`, error.message);
            return res.status(500).json({ status: "error", message: `Unable to load this ${name} right now.` });
        }
    }

    async function create(req, res) {
        const parsed = parse(req.body || {});
        if (parsed.error) {
            return res.status(400).json({ status: "error", message: parsed.error });
        }

        try {
            const owner = await farmerIdForRequest(req, req.body || {});
            if (owner.error) {
                return res.status(400).json({ status: "error", message: owner.error });
            }
            const id = await model.create({ ...parsed.values, farmerId: owner.farmerId });
            return res.status(201).json({ status: "success", id });
        } catch (error) {
            console.error(`Unable to create ${name}:`, error.message);
            return res.status(500).json({ status: "error", message: `Unable to save this ${name} right now.` });
        }
    }

    async function update(req, res) {
        const parsed = parse(req.body || {});
        if (parsed.error) {
            return res.status(400).json({ status: "error", message: parsed.error });
        }

        try {
            const record = await findAccessibleRecord(req, res, model, req.params.id);
            if (!record) return;

            const owner = req.user.role === "farmer"
                ? { farmerId: record.farmer_id }
                : await farmerIdForRequest(req, req.body || {});
            if (owner.error) {
                return res.status(400).json({ status: "error", message: owner.error });
            }
            await model.update(record.id, { ...parsed.values, farmerId: owner.farmerId });
            return res.json({ status: "success", message: `${name} updated.` });
        } catch (error) {
            console.error(`Unable to update ${name}:`, error.message);
            return res.status(500).json({ status: "error", message: `Unable to update this ${name} right now.` });
        }
    }

    async function remove(req, res) {
        try {
            const record = await findAccessibleRecord(req, res, model, req.params.id);
            if (!record) return;
            await model.remove(record.id);
            return res.json({ status: "success", message: `${name} deleted.` });
        } catch (error) {
            console.error(`Unable to delete ${name}:`, error.message);
            return res.status(500).json({ status: "error", message: `Unable to delete this ${name} right now.` });
        }
    }

    return { list, get, create, update, remove };
}

module.exports = createRecordController;
