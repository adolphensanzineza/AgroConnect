const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");
const generateToken = require("../utils/generateToken");

async function login(req, res) {
    const body = req.body || {};
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
        return res.status(400).json({
            status: "error",
            message: "Enter your email and password."
        });
    }

    try {
        const user = await userModel.findByEmail(email);

        if (!user || user.status !== "active" || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                status: "error",
                message: "The email or password is incorrect."
            });
        }

        const token = generateToken(user);
        return res.json({
            status: "success",
            token,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Login failed:", error.message);
        return res.status(500).json({
            status: "error",
            message: "Unable to sign in right now. Please try again."
        });
    }
}

module.exports = { login };