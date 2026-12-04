const cropModel = require("../models/cropModel");
const createRecordController = require("./recordController");
const { dateValue } = require("./recordHelpers");

function parseCrop(body) {
    const cropName = typeof body.crop_name === "string" ? body.crop_name.trim() : "";
    const farmLocation = typeof body.farm_location === "string" ? body.farm_location.trim() : "";
    const status = typeof body.status === "string" ? body.status.trim() : "Growing";
    const plantingDate = dateValue(body.planting_date);

    if (!cropName || cropName.length > 100) {
        return { error: "Crop name is required and must be 100 characters or fewer." };
    }
    if (plantingDate === undefined) {
        return { error: "Enter a valid planting date." };
    }
    if (farmLocation.length > 150 || !status || status.length > 50) {
        return { error: "Enter a valid farm location and crop status." };
    }

    return { values: { cropName, plantingDate, farmLocation: farmLocation || null, status } };
}

module.exports = createRecordController({ name: "crop record", model: cropModel, parse: parseCrop });