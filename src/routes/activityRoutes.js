const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const activityController = require("../controllers/activityController");

const router = express.Router();

router.use(authenticate);
router.get("/", activityController.list);
router.get("/:id", activityController.get);
router.post("/", activityController.create);
router.put("/:id", activityController.update);
router.delete("/:id", activityController.remove);

module.exports = router;