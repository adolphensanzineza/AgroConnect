const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");
const resourceController = require("../controllers/resourceController");

const router = express.Router();

router.use(authenticate);
router.get("/", resourceController.list);
router.get("/:id", resourceController.get);
router.post("/", requireRole("admin", "officer"), resourceController.create);
router.put("/:id", requireRole("admin", "officer"), resourceController.update);
router.delete("/:id", requireRole("admin", "officer"), resourceController.remove);

module.exports = router;