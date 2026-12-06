const bcrypt = require("bcrypt");
const db = require("../config/database");
const userModel = require("../models/userModel");
const generateToken = require("../utils/generateToken");
const { hashInvitationToken, isValidInvitationToken } = require("../utils/invitationTokens");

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

async function validateInvitation(req, res) {
    const token = typeof req.body?.token === "string" ? req.body.token.trim() : "";
    if (!isValidInvitationToken(token)) {
        return res.status(400).json({
            status: "error",
            message: "Use a valid invitation link."
        });
    }

    try {
        const [rows] = await db.execute(
            `SELECT email, role, expires_at
             FROM registration_invites
             WHERE token_hash = ? AND used_at IS NULL AND expires_at > UTC_TIMESTAMP()
             LIMIT 1`,
            [hashInvitationToken(token)]
        );

        if (!rows[0]) {
            return res.status(400).json({
                status: "error",
                message: "This invitation is invalid, expired or already used."
            });
        }

        return res.json({
            status: "success",
            invitation: rows[0]
        });
    } catch (error) {
        console.error("Unable to validate registration invitation:", error.message);
        return res.status(500).json({
            status: "error",
            message: "Unable to validate this invitation right now."
        });
    }
}

async function registerWithInvitation(req, res) {
    const body = req.body || {};
    const token = typeof body.token === "string" ? body.token.trim() : "";
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const location = typeof body.location === "string" ? body.location.trim() : "";

    if (!isValidInvitationToken(token)) {
        return res.status(400).json({
            status: "error",
            message: "Use a valid invitation link."
        });
    }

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

    let connection;
    let transactionStarted = false;

    try {
        const [eligibleInvites] = await db.execute(
            `SELECT email, role
             FROM registration_invites
             WHERE token_hash = ? AND used_at IS NULL AND expires_at > UTC_TIMESTAMP()
             LIMIT 1`,
            [hashInvitationToken(token)]
        );
        const eligibleInvitation = eligibleInvites[0];

        if (!eligibleInvitation || eligibleInvitation.email !== email) {
            return res.status(400).json({
                status: "error",
                message: "This invitation is invalid, expired or does not match the invited email."
            });
        }

        if (eligibleInvitation.role === "farmer" && (!phone || phone.length > 20 || !location || location.length > 150)) {
            return res.status(400).json({
                status: "error",
                message: "Farmer accounts need a phone number and location."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        connection = await db.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;

        const [invites] = await connection.execute(
            `SELECT id, email, role
             FROM registration_invites
             WHERE token_hash = ? AND used_at IS NULL AND expires_at > UTC_TIMESTAMP()
             LIMIT 1
             FOR UPDATE`,
            [hashInvitationToken(token)]
        );
        const invitation = invites[0];

        if (!invitation || invitation.email !== email) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(400).json({
                status: "error",
                message: "This invitation is invalid, expired or does not match the invited email."
            });
        }

        const [result] = await connection.execute(
            `INSERT INTO users (full_name, email, password, role)
             VALUES (?, ?, ?, ?)`,
            [fullName, email, passwordHash, invitation.role]
        );

        if (invitation.role === "farmer") {
            await connection.execute(
                `INSERT INTO farmers (user_id, full_name, phone, location)
                 VALUES (?, ?, ?, ?)`,
                [result.insertId, fullName, phone, location]
            );
        }

        await connection.execute(
            "UPDATE registration_invites SET used_at = UTC_TIMESTAMP() WHERE id = ?",
            [invitation.id]
        );
        await connection.commit();
        transactionStarted = false;

        return res.status(201).json({
            status: "success",
            message: "Your account has been created. You can now sign in.",
            user: {
                id: result.insertId,
                full_name: fullName,
                email,
                role: invitation.role
            }
        });
    } catch (error) {
        if (transactionStarted) {
            await connection.rollback();
        }
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                status: "error",
                message: "An account with that email already exists."
            });
        }

        console.error("Unable to register invited user:", error.message);
        return res.status(500).json({
            status: "error",
            message: "Unable to create this account right now."
        });
    } finally {
        if (connection) {
            connection.release();
        }
    }
}

module.exports = { login, validateInvitation, registerWithInvitation };