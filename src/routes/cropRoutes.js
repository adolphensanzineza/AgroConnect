const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const cropController = require("../controllers/cropController");

const router = express.Router();

router.use(authenticate);
router.get("/", cropController.list);
router.get("/:id", cropController.get);
router.post("/", cropController.create);
router.put("/:id", cropController.update);
router.delete("/:id", cropController.remove);

module.exports = router;