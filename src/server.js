const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const db = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const farmerRoutes = require("./routes/farmerRoutes");
const cropRoutes = require("./routes/cropRoutes");
const activityRoutes = require("./routes/activityRoutes");
const productionRoutes = require("./routes/productionRoutes");
const resourceRoutes = require("./routes/resourceRoutes");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/farmers", farmerRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/production", productionRoutes);
app.use("/api/resources", resourceRoutes);

const clientBuildDirectory = path.join(__dirname, "../client/dist");
const publicDirectory = path.join(__dirname, "../public");
const frontendDirectory = fs.existsSync(clientBuildDirectory) ? clientBuildDirectory : publicDirectory;

app.get("/login.html", (req, res) => {
    res.redirect("/");
});

app.use(express.static(frontendDirectory));

// Server health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "AgroConnect server is running"
    });
});

// Database connection test
app.get("/api/db-test", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT NOW() AS database_time");

        res.json({
            status: "success",
            message: "AgroConnect database connected successfully",
            database: "agroconnect",
            time: rows[0].database_time
        });

    } catch (error) {
        console.error("Database connection error:", error.message);

        res.status(500).json({
            status: "error",
            message: "Database connection failed"
        });
    }
});

app.use((req, res, next) => {
    if (
        req.method === "GET" &&
        !req.path.startsWith("/api/") &&
        fs.existsSync(path.join(clientBuildDirectory, "index.html"))
    ) {
        return res.sendFile(path.join(clientBuildDirectory, "index.html"));
    }

    return next();
});

// Start server
const PORT = process.env.PORT || 3101;

app.listen(PORT, () => {
    console.log(`AgroConnect server running at http://localhost:${PORT}`);
});
