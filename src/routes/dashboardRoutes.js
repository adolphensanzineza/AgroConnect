const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const { getSummary } = require("../controllers/dashboardController");

const router = express.Router();

router.use(authenticate);
router.get("/summary", getSummary);

module.exports = router;
