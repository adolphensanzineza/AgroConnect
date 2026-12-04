const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");
const farmerController = require("../controllers/farmerController");

const router = express.Router();

router.use(authenticate);
router.get("/me", requireRole("farmer"), farmerController.getMine);
router.put("/me", requireRole("farmer"), farmerController.updateMine);
router.get("/", requireRole("admin", "officer"), farmerController.list);
router.put("/:id", requireRole("admin", "officer"), farmerController.update);

module.exports = router;