const assert = require("node:assert/strict");
const test = require("node:test");
const {
    createInvitationToken,
    hashInvitationToken,
    isValidInvitationToken
} = require("../src/utils/invitationTokens");

test("created invitation tokens use the accepted secure token format", () => {
    const token = createInvitationToken();

    assert.equal(isValidInvitationToken(token), true);
    assert.equal(token.length, 43);
});

test("invitation token hashes are deterministic SHA-256 values", () => {
    const token = "A".repeat(43);

    assert.equal(hashInvitationToken(token), hashInvitationToken(token));
    assert.match(hashInvitationToken(token), /^[a-f0-9]{64}$/);
    assert.notEqual(hashInvitationToken(token), token);
});

test("invitation token validation rejects malformed values", () => {
    for (const token of ["", "short", "A".repeat(42), "A".repeat(44), "A".repeat(42) + "!"]) {
        assert.equal(isValidInvitationToken(token), false);
    }
});
