const productionModel = require("../models/productionModel");
const createRecordController = require("./recordController");
const { dateValue } = require("./recordHelpers");

function parseProduction(body) {
    const cropName = typeof body.crop_name === "string" ? body.crop_name.trim() : "";
    const unit = typeof body.unit === "string" ? body.unit.trim() : "kg";
    const quantity = Number(body.quantity);
    const harvestDate = dateValue(body.harvest_date);

    if (!cropName || cropName.length > 100) {
        return { error: "Crop name is required and must be 100 characters or fewer." };
    }
    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 99999999.99) {
        return { error: "Enter a harvest quantity greater than zero." };
    }
    if (harvestDate === undefined) {
        return { error: "Enter a valid harvest date." };
    }
    if (!unit || unit.length > 30) {
        return { error: "Unit is required and must be 30 characters or fewer." };
    }
    return { values: { cropName, quantity, harvestDate, unit } };
}

module.exports = createRecordController({
    name: "harvest record",
    model: productionModel,
    parse: parseProduction
});