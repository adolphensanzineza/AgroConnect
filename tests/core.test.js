const assert = require("node:assert/strict");
const test = require("node:test");
const { dateValue, positiveId } = require("../src/controllers/recordHelpers");
const requireRole = require("../src/middleware/roleMiddleware");

test("positiveId accepts positive integer values", () => {
    assert.equal(positiveId(12), 12);
    assert.equal(positiveId("12"), 12);
});

test("positiveId rejects zero, negative, decimal, and non-numeric values", () => {
    for (const value of [0, -1, 1.5, "invalid", ""]) {
        assert.equal(positiveId(value), null);
    }
});

test("dateValue accepts valid ISO dates and empty optional values", () => {
    assert.equal(dateValue("2024-02-29"), "2024-02-29");
    assert.equal(dateValue(""), null);
    assert.equal(dateValue(null), null);
});

test("dateValue rejects impossible dates and unsupported formats", () => {
    assert.equal(dateValue("2023-02-29"), undefined);
    assert.equal(dateValue("2024-2-9"), undefined);
    assert.equal(dateValue(20240209), undefined);
});

test("requireRole calls next for an allowed role", () => {
    let nextCalled = false;
    const response = createResponse();

    requireRole("admin")(
        { user: { role: "admin" } },
        response,
        () => { nextCalled = true; }
    );

    assert.equal(nextCalled, true);
    assert.equal(response.statusCode, null);
});

test("requireRole rejects missing or disallowed roles", () => {
    for (const user of [null, { role: "farmer" }]) {
        const response = createResponse();

        requireRole("admin")({ user }, response, () => {
            assert.fail("next should not be called for a disallowed role");
        });

        assert.equal(response.statusCode, 403);
        assert.equal(response.body.status, "error");
    }
});

function createResponse() {
    return {
        statusCode: null,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        }
    };
}
