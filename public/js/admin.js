const token = sessionStorage.getItem("agroconnect_token");
const storedUser = sessionStorage.getItem("agroconnect_user");

if (!token || !storedUser) {
    window.location.replace("/");
} else {
    let currentUser;
    try {
        currentUser = JSON.parse(storedUser);
    } catch {
        currentUser = null;
    }

    if (!currentUser || currentUser.role !== "admin") {
        sessionStorage.removeItem("agroconnect_token");
        sessionStorage.removeItem("agroconnect_user");
        window.location.replace("/");
    } else {
        initializeAdminPage(currentUser);
    }
}

function initializeAdminPage(user) {
    const tableBody = document.getElementById("users-table-body");
    const pageMessage = document.getElementById("page-message");
    const dashboardMessage = document.getElementById("dashboard-message");
    const createForm = document.getElementById("create-user-form");
    const createMessage = document.getElementById("create-message");
    const createButton = document.getElementById("create-button");
    const roleSelect = document.getElementById("new-role");
    const farmerFields = document.getElementById("farmer-fields");
    const phoneInput = document.getElementById("phone");
    const locationInput = document.getElementById("location");

    document.getElementById("profile-name").textContent = user.full_name;
    document.getElementById("profile-initials").textContent = user.full_name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");
    document.getElementById("welcome-name").textContent = user.full_name.split(/\s+/)[0];

    document.getElementById("logout-button").addEventListener("click", () => {
        sessionStorage.removeItem("agroconnect_token");
        sessionStorage.removeItem("agroconnect_user");
        window.location.assign("/");
    });

    function setFarmerFieldsVisible() {
        const isFarmer = roleSelect.value === "farmer";
        farmerFields.hidden = !isFarmer;
        phoneInput.required = isFarmer;
        locationInput.required = isFarmer;
    }

    roleSelect.addEventListener("change", setFarmerFieldsVisible);
    setFarmerFieldsVisible();

    async function request(url, options) {
        const headers = {
            Authorization: `Bearer ${token}`,
            ...(options && options.body ? { "Content-Type": "application/json" } : {})
        };
        const response = await fetch(url, { ...options, headers });
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
            throw new Error(`The server returned an unexpected response (HTTP ${response.status}). Restart AgroConnect and reload this page.`);
        }
        const result = await response.json();

        if (response.status === 401) {
            sessionStorage.removeItem("agroconnect_token");
            sessionStorage.removeItem("agroconnect_user");
            window.location.replace("/");
            throw new Error("Your session has expired. Please sign in again.");
        }

        if (!response.ok) {
            throw new Error(result.message || "The request could not be completed.");
        }
        return result;
    }

    function addCell(row, value, className) {
        const cell = document.createElement("td");
        cell.textContent = value;
        if (className) {
            cell.className = className;
        }
        row.appendChild(cell);
        return cell;
    }

    function addPill(cell, text, className) {
        const pill = document.createElement("span");
        pill.className = className;
        pill.textContent = text;
        cell.appendChild(pill);
    }

    function formatDate(value) {
        if (!value) {
            return "Date not set";
        }

        const date = new Date(value);
        return Number.isNaN(date.getTime())
            ? "Date not set"
            : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    }

    function renderDashboard(summary) {
        document.getElementById("farmer-count").textContent = summary.farmers;
        document.getElementById("crop-count").textContent = summary.growingCrops;
        document.getElementById("resource-count").textContent = summary.resources;
        document.getElementById("harvest-count").textContent = summary.harvestRecords;

        const activityList = document.getElementById("activity-list");
        activityList.replaceChildren();
        if (summary.recentActivities.length === 0) {
            const empty = document.createElement("li");
            empty.className = "list-placeholder";
            empty.textContent = "No farm activities have been recorded yet.";
            activityList.appendChild(empty);
        } else {
            summary.recentActivities.forEach((activity) => {
                const item = document.createElement("li");
                item.className = "activity-row";

                const symbol = document.createElement("span");
                symbol.className = "activity-symbol";
                symbol.setAttribute("aria-hidden", "true");
                symbol.textContent = "↗";
                item.appendChild(symbol);

                const copy = document.createElement("span");
                copy.className = "activity-copy";
                const title = document.createElement("strong");
                title.textContent = activity.activity_name;
                const detail = document.createElement("span");
                detail.textContent = activity.farmer_name || "Farmer not assigned";
                copy.append(title, detail);
                item.appendChild(copy);

                const date = document.createElement("time");
                date.className = "activity-date";
                date.textContent = formatDate(activity.activity_date);
                item.appendChild(date);
                activityList.appendChild(item);
            });
        }

        const harvestList = document.getElementById("harvest-list");
        harvestList.replaceChildren();
        if (summary.recentProduction.length === 0) {
            const empty = document.createElement("li");
            empty.className = "list-placeholder";
            empty.textContent = "No harvest records have been added yet.";
            harvestList.appendChild(empty);
        } else {
            summary.recentProduction.forEach((harvest) => {
                const item = document.createElement("li");
                item.className = "harvest-row";

                const copy = document.createElement("span");
                copy.className = "harvest-copy";
                const title = document.createElement("strong");
                title.textContent = harvest.crop_name;
                const detail = document.createElement("span");
                detail.textContent = `${harvest.farmer_name || "Farmer not assigned"} · ${formatDate(harvest.harvest_date)}`;
                copy.append(title, detail);
                item.appendChild(copy);

                const quantity = document.createElement("span");
                quantity.className = "harvest-quantity";
                quantity.textContent = `${harvest.quantity} ${harvest.unit || ""}`.trim();
                item.appendChild(quantity);
                harvestList.appendChild(item);
            });
        }
    }

    async function loadDashboard() {
        dashboardMessage.textContent = "";
        try {
            const result = await request("/api/dashboard/summary");
            renderDashboard(result.summary);
        } catch (error) {
            dashboardMessage.textContent = error.message;
        }
    }

    function renderUsers(users) {
        tableBody.replaceChildren();
        document.getElementById("user-count").textContent = String(users.length);
        document.getElementById("list-count").textContent = `${users.length} account${users.length === 1 ? "" : "s"}`;

        if (users.length === 0) {
            const row = document.createElement("tr");
            const cell = addCell(row, "No accounts have been created yet.", "empty-row");
            cell.colSpan = 5;
            tableBody.appendChild(row);
            return;
        }

        users.forEach((userItem) => {
            const row = document.createElement("tr");
            addCell(row, userItem.full_name, "user-name");
            addCell(row, userItem.email);

            const roleCell = document.createElement("td");
            const roleLabel = {
                admin: "Administrator",
                farmer: "Farmer",
                officer: "Agricultural officer"
            }[userItem.role] || userItem.role;
            const roleClass = userItem.role === "admin"
                ? "role-pill role-admin"
                : userItem.role === "officer"
                    ? "role-pill role-officer"
                    : "role-pill";
            addPill(roleCell, roleLabel, roleClass);
            row.appendChild(roleCell);

            const statusCell = document.createElement("td");
            addPill(
                statusCell,
                userItem.status === "active" ? "Active" : "Inactive",
                userItem.status === "active" ? "status-pill" : "status-pill status-inactive"
            );
            row.appendChild(statusCell);

            const createdDate = new Date(userItem.created_at);
            addCell(row, Number.isNaN(createdDate.getTime())
                ? "—"
                : createdDate.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }));
            tableBody.appendChild(row);
        });
    }

    async function loadUsers() {
        pageMessage.textContent = "";
        try {
            const result = await request("/api/users");
            renderUsers(result.users);
        } catch (error) {
            pageMessage.textContent = error.message;
            tableBody.replaceChildren();
            const row = document.createElement("tr");
            const cell = addCell(row, "Unable to load accounts.", "empty-row");
            cell.colSpan = 5;
            tableBody.appendChild(row);
        }
    }

    createForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        createMessage.textContent = "";
        createMessage.classList.remove("success-message");
        if (!createForm.reportValidity()) {
            return;
        }

        createButton.disabled = true;
        createButton.textContent = "Creating…";

        try {
            const formData = new FormData(createForm);
            await request("/api/users", {
                method: "POST",
                body: JSON.stringify(Object.fromEntries(formData.entries()))
            });
            createForm.reset();
            setFarmerFieldsVisible();
            createMessage.textContent = "Account created successfully.";
            createMessage.classList.add("success-message");
            await loadUsers();
        } catch (error) {
            createMessage.classList.remove("success-message");
            createMessage.textContent = error.message;
        } finally {
            createButton.disabled = false;
            createButton.textContent = "Create account";
        }
    });

    loadDashboard();
    loadUsers();
}
