const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");

const validRoles = new Set(["admin", "farmer", "officer"]);

async function listUsers(req, res) {
    try {
        const users = await userModel.listUsers();
        return res.json({ status: "success", users });
    } catch (error) {
        console.error("Unable to list users:", error.message);
        return res.status(500).json({
            status: "error",
            message: "Unable to load users right now."
        });
    }
}

async function createUser(req, res) {
    const body = req.body || {};
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const role = typeof body.role === "string" ? body.role : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const location = typeof body.location === "string" ? body.location.trim() : "";

    if (!fullName || fullName.length > 150) {
        return res.status(400).json({
            status: "error",
            message: "Enter a name between 1 and 150 characters."
        });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150) {
        return res.status(400).json({
            status: "error",
            message: "Enter a valid email address."
        });
    }

    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
        return res.status(400).json({
            status: "error",
            message: "Password needs at least 8 characters and cannot exceed 72 UTF-8 bytes."
        });
    }

    if (!validRoles.has(role)) {
        return res.status(400).json({
            status: "error",
            message: "Choose a valid user role."
        });
    }

    if (role === "farmer" && (!phone || phone.length > 20 || !location || location.length > 150)) {
        return res.status(400).json({
            status: "error",
            message: "Farmer accounts need a phone number and location."
        });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 12);
        const user = await userModel.createUser({
            fullName,
            email,
            passwordHash,
            role,
            phone,
            location
        });

        return res.status(201).json({ status: "success", user });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                status: "error",
                message: "An account with that email already exists."
            });
        }

        console.error("Unable to create user:", error.message);
        return res.status(500).json({
            status: "error",
            message: "Unable to create this account right now."
        });
    }
}

module.exports = { listUsers, createUser };
