export async function apiRequest(path, { token, ...options } = {}) {
    const headers = new Headers(options.headers || {});
    if (options.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(path, { ...options, headers });
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
        throw new Error(`The server returned an unexpected response (HTTP ${response.status}). Restart AgroConnect and reload this page.`);
    }

    const result = await response.json();
    if (!response.ok) {
        const error = new Error(result.message || "The request could not be completed.");
        error.status = response.status;
        throw error;
    }
    return result;
}

export function dashboardPath(role) {
    return `/dashboard/${role}`;
}
