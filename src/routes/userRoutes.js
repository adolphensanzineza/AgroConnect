const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");
const { listUsers, createUser, createInvitation } = require("../controllers/userController");

const router = express.Router();

router.use(authenticate, requireRole("admin"));
router.get("/", listUsers);
router.post("/", createUser);
router.post("/invitations", createInvitation);

module.exports = router;
