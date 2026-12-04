const activityModel = require("../models/activityModel");
const createRecordController = require("./recordController");
const { dateValue } = require("./recordHelpers");

function parseActivity(body) {
    const activityName = typeof body.activity_name === "string" ? body.activity_name.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const activityDate = dateValue(body.activity_date);

    if (!activityName || activityName.length > 100) {
        return { error: "Activity name is required and must be 100 characters or fewer." };
    }
    if (activityDate === undefined) {
        return { error: "Enter a valid activity date." };
    }
    if (description.length > 5000) {
        return { error: "Activity description must be 5,000 characters or fewer." };
    }
    return { values: { activityName, activityDate, description: description || null } };
}

module.exports = createRecordController({
    name: "activity record",
    model: activityModel,
    parse: parseActivity
});