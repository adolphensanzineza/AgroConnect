const db = require("../config/database");

async function getFarmerSummary(userId) {
    const [farmerRows] = await db.execute(
        "SELECT id, full_name, location FROM farmers WHERE user_id = ? LIMIT 1",
        [userId]
    );
    const farmer = farmerRows[0];

    if (!farmer) {
        return null;
    }

    const [cropRows] = await db.execute(
        `SELECT id, crop_name, planting_date, farm_location, status
         FROM crops
         WHERE farmer_id = ?
         ORDER BY planting_date DESC, id DESC`,
        [farmer.id]
    );
    const [activityRows] = await db.execute(
        `SELECT id, activity_name, activity_date, description
         FROM activities
         WHERE farmer_id = ?
         ORDER BY activity_date DESC, id DESC
         LIMIT 5`,
        [farmer.id]
    );
    const [productionRows] = await db.execute(
        `SELECT id, crop_name, quantity, harvest_date, unit
         FROM production
         WHERE farmer_id = ?
         ORDER BY harvest_date DESC, id DESC
         LIMIT 5`,
        [farmer.id]
    );
    const [productionCountRows] = await db.execute(
        "SELECT COUNT(*) AS total FROM production WHERE farmer_id = ?",
        [farmer.id]
    );
    const [activityCountRows] = await db.execute(
        "SELECT COUNT(*) AS total FROM activities WHERE farmer_id = ?",
        [farmer.id]
    );
    const [monthlyProduction] = await db.execute(
        `SELECT DATE_FORMAT(harvest_date, '%b') AS month,
                DATE_FORMAT(harvest_date, '%Y-%m') AS period,
                COUNT(*) AS records
         FROM production
         WHERE farmer_id = ?
           AND harvest_date >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
         GROUP BY period, month
         ORDER BY period`,
        [farmer.id]
    );

    return {
        farmers: 1,
        myCrops: cropRows.length,
        growingCrops: cropRows.filter((crop) => crop.status === "Growing").length,
        resources: 0,
        harvestRecords: productionCountRows[0].total,
        activityRecords: activityCountRows[0].total,
        farmer,
        crops: cropRows,
        recentActivities: activityRows,
        recentProduction: productionRows,
        productionByMonth: monthlyProduction
    };
}

async function getSummary(req, res) {
    try {
        if (req.user.role === "farmer") {
            const summary = await getFarmerSummary(req.user.id);
            if (!summary) {
                return res.status(404).json({
                    status: "error",
                    message: "Your farmer profile is not set up yet. Contact an administrator."
                });
            }
            return res.json({ status: "success", summary });
        }

        const [farmerRows] = await db.execute(
            "SELECT COUNT(*) AS total FROM farmers"
        );
        const [cropRows] = await db.execute(
            "SELECT COUNT(*) AS total FROM crops WHERE status = 'Growing'"
        );
        const [resourceRows] = await db.execute(
            "SELECT COUNT(*) AS total FROM resources"
        );
        const [productionRows] = await db.execute(
            "SELECT COUNT(*) AS total FROM production"
        );
        const [activities] = await db.execute(
            `SELECT a.id, a.activity_name, a.activity_date, a.description,
                    f.full_name AS farmer_name
             FROM activities a
             LEFT JOIN farmers f ON f.id = a.farmer_id
             ORDER BY a.activity_date DESC, a.id DESC
             LIMIT 5`
        );
        const [production] = await db.execute(
            `SELECT p.id, p.crop_name, p.quantity, p.harvest_date, p.unit,
                    f.full_name AS farmer_name
             FROM production p
             LEFT JOIN farmers f ON f.id = p.farmer_id
             ORDER BY p.harvest_date DESC, p.id DESC
             LIMIT 5`
        );
        const [monthlyProduction] = await db.execute(
            `SELECT DATE_FORMAT(harvest_date, '%b') AS month,
                    DATE_FORMAT(harvest_date, '%Y-%m') AS period,
                    COUNT(*) AS records
             FROM production
             WHERE harvest_date >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
             GROUP BY period, month
             ORDER BY period`
        );

        return res.json({
            status: "success",
            summary: {
                farmers: farmerRows[0].total,
                growingCrops: cropRows[0].total,
                resources: resourceRows[0].total,
                harvestRecords: productionRows[0].total,
                totalCrops: cropRows[0].total,
                recentActivities: activities,
                recentProduction: production,
                productionByMonth: monthlyProduction
            }
        });
    } catch (error) {
        console.error("Unable to load dashboard summary:", error.message);
        return res.status(500).json({
            status: "error",
            message: "Unable to load the agricultural overview right now."
        });
    }
}

module.exports = { getSummary };
