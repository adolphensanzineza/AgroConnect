const express = require("express");
const { login, validateInvitation, registerWithInvitation } = require("../controllers/authController");

const router = express.Router();

router.post("/login", login);
router.post("/invitations/validate", validateInvitation);
router.post("/register", registerWithInvitation);

module.exports = router;