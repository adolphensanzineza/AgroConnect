const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const productionController = require("../controllers/productionController");

const router = express.Router();

router.use(authenticate);
router.get("/", productionController.list);
router.get("/:id", productionController.get);
router.post("/", productionController.create);
router.put("/:id", productionController.update);
router.delete("/:id", productionController.remove);

module.exports = router;