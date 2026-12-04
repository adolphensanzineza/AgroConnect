const jwt = require("jsonwebtoken");
const db = require("../config/database");

async function authenticate(req, res, next) {
    const authorization = req.get("authorization") || "";
    const [scheme, token] = authorization.split(" ");

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({
            status: "error",
            message: "Sign in to continue."
        });
    }

    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is required to verify authentication tokens.");
        }

        const claims = jwt.verify(token, process.env.JWT_SECRET);
        const userId = Number(claims.sub);
        if (!Number.isInteger(userId) || userId < 1) {
            return res.status(401).json({
                status: "error",
                message: "Your session is invalid. Please sign in again."
            });
        }

        const [rows] = await db.execute(
            "SELECT id, full_name, email, role, status FROM users WHERE id = ? LIMIT 1",
            [userId]
        );
        const user = rows[0];
        if (!user || user.status !== "active") {
            return res.status(401).json({
                status: "error",
                message: "Your account is unavailable. Please contact an administrator."
            });
        }

        req.user = user;
        return next();
    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
            return res.status(401).json({
                status: "error",
                message: "Your session has expired. Please sign in again."
            });
        }

        console.error("Authentication failed:", error.message);
        return res.status(500).json({
            status: "error",
            message: "Unable to verify your account right now."
        });
    }
}

module.exports = authenticate;