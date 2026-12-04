const expectedRole = document.body.dataset.role;
const token = sessionStorage.getItem("agroconnect_token");
const storedUser = sessionStorage.getItem("agroconnect_user");
const dashboardByRole = {
    admin: "/dashboard/admin.html",
    farmer: "/dashboard/farmer.html",
    officer: "/dashboard/officer.html"
};

if (!token || !storedUser) {
    window.location.replace("/");
} else {
    let user;
    try {
        user = JSON.parse(storedUser);
    } catch {
        user = null;
    }

    if (!user || !dashboardByRole[user.role]) {
        sessionStorage.removeItem("agroconnect_token");
        sessionStorage.removeItem("agroconnect_user");
        window.location.replace("/");
    } else if (user.role !== expectedRole) {
        window.location.replace(dashboardByRole[user.role]);
    } else {
        initializeRoleDashboard(user);
    }
}

function initializeRoleDashboard(user) {
    const message = document.getElementById("dashboard-message");
    const name = user.full_name || "there";
    document.getElementById("welcome-name").textContent = name.split(/\s+/)[0];
    document.getElementById("profile-name").textContent = name;
    document.getElementById("profile-initials").textContent = name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");

    document.getElementById("logout-button").addEventListener("click", () => {
        sessionStorage.removeItem("agroconnect_token");
        sessionStorage.removeItem("agroconnect_user");
        window.location.assign("/");
    });

    function formatDate(value) {
        if (!value) {
            return "Date not set";
        }

        const dateValue = /^\d{4}-\d{2}-\d{2}$/.test(value)
            ? `${value}T12:00:00`
            : value;
        const date = new Date(dateValue);
        return Number.isNaN(date.getTime())
            ? "Date not set"
            : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    }

    async function loadSummary() {
        message.textContent = "";

        try {
            const response = await fetch("/api/dashboard/summary", {
                headers: { Authorization: `Bearer ${token}` }
            });
            const contentType = response.headers.get("content-type") || "";
            if (!contentType.includes("application/json")) {
                throw new Error(`The server returned an unexpected response (HTTP ${response.status}). Restart AgroConnect and reload this page.`);
            }

            const result = await response.json();
            if (response.status === 401) {
                sessionStorage.removeItem("agroconnect_token");
                sessionStorage.removeItem("agroconnect_user");
                window.location.replace("/");
                return;
            }
            if (!response.ok) {
                throw new Error(result.message || "Unable to load your dashboard.");
            }

            renderSummary(result.summary);
        } catch (error) {
            message.textContent = error.message || "Unable to load your dashboard. Please try again.";
        }
    }

    function renderSummary(summary) {
        document.querySelectorAll("[data-metric]").forEach((element) => {
            const value = summary[element.dataset.metric];
            element.textContent = value === undefined || value === null ? "0" : String(value);
        });

        if (summary.farmer && summary.farmer.location) {
            document.getElementById("farm-location").textContent = `Farm location: ${summary.farmer.location}`;
        }

        renderCrops(summary.crops || []);
        renderActivities(summary.recentActivities || []);
        renderHarvests(summary.recentProduction || []);
    }

    function renderCrops(crops) {
        const tableBody = document.getElementById("crop-table-body");
        if (!tableBody) {
            return;
        }

        tableBody.replaceChildren();
        if (crops.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.className = "empty-row";
            cell.colSpan = 4;
            cell.textContent = "No crops have been added to your farm yet.";
            row.appendChild(cell);
            tableBody.appendChild(row);
            return;
        }

        crops.forEach((crop) => {
            const row = document.createElement("tr");
            [crop.crop_name, crop.farm_location || "—", formatDate(crop.planting_date)]
                .forEach((value) => {
                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.appendChild(cell);
                });

            const statusCell = document.createElement("td");
            const status = document.createElement("span");
            status.className = "status-pill";
            status.textContent = crop.status || "Not set";
            statusCell.appendChild(status);
            row.appendChild(statusCell);
            tableBody.appendChild(row);
        });
    }

    function renderActivities(activities) {
        const list = document.getElementById("activity-list");
        list.replaceChildren();
        if (activities.length === 0) {
            appendEmpty(list, "No farm activities have been recorded yet.");
            return;
        }

        activities.forEach((activity) => {
            const item = document.createElement("li");
            item.className = "activity-row";
            const symbol = document.createElement("span");
            symbol.className = "activity-symbol";
            symbol.setAttribute("aria-hidden", "true");
            symbol.textContent = "↗";
            const copy = document.createElement("span");
            copy.className = "activity-copy";
            const title = document.createElement("strong");
            title.textContent = activity.activity_name;
            const detail = document.createElement("span");
            detail.textContent = activity.farmer_name || activity.description || "Farm activity recorded";
            copy.append(title, detail);
            const date = document.createElement("time");
            date.className = "activity-date";
            date.textContent = formatDate(activity.activity_date);
            item.append(symbol, copy, date);
            list.appendChild(item);
        });
    }

    function renderHarvests(harvests) {
        const list = document.getElementById("harvest-list");
        list.replaceChildren();
        if (harvests.length === 0) {
            appendEmpty(list, "No harvest records have been added yet.");
            return;
        }

        harvests.forEach((harvest) => {
            const item = document.createElement("li");
            item.className = "harvest-row";
            const copy = document.createElement("span");
            copy.className = "harvest-copy";
            const title = document.createElement("strong");
            title.textContent = harvest.crop_name;
            const detail = document.createElement("span");
            detail.textContent = [
                harvest.farmer_name || (expectedRole === "farmer" ? "Your farm" : "Farmer not assigned"),
                formatDate(harvest.harvest_date)
            ].join(" · ");
            copy.append(title, detail);
            const quantity = document.createElement("span");
            quantity.className = "harvest-quantity";
            quantity.textContent = `${harvest.quantity} ${harvest.unit || ""}`.trim();
            item.append(copy, quantity);
            list.appendChild(item);
        });
    }

    function appendEmpty(list, text) {
        const empty = document.createElement("li");
        empty.className = "list-placeholder";
        empty.textContent = text;
        list.appendChild(empty);
    }

    loadSummary();
}
