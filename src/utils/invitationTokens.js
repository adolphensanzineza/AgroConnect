const { createHash, randomBytes } = require("node:crypto");

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

function createInvitationToken() {
    return randomBytes(32).toString("base64url");
}

function hashInvitationToken(token) {
    return createHash("sha256").update(token).digest("hex");
}

function isValidInvitationToken(token) {
    return typeof token === "string" && TOKEN_PATTERN.test(token);
}

module.exports = { createInvitationToken, hashInvitationToken, isValidInvitationToken };
