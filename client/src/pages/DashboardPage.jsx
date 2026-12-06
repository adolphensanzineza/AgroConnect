import React, { useEffect, useMemo, useState } from "react";
import {
    Activity,
    CirclePlus,
    ClipboardCheck,
    Sprout,
    Users,
    Wheat,
    Boxes,
    UserRoundPlus,
    Link2,
    Copy
} from "lucide-react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";
import { apiRequest } from "../api.js";
import DashboardLayout from "../components/DashboardLayout.jsx";
import RecordManager from "../components/RecordManager.jsx";
import { EmptyState, LoadingState, StatCard, StatusBadge } from "../components/DashboardWidgets.jsx";

const roleContent = {
    admin: {
        eyebrow: "AGRICULTURAL OVERVIEW",
        title: "Welcome back",
        description: "Live information from farmer profiles, crop records and production data.",
        stats: [
            { key: "farmers", title: "Registered farmers", note: "Farmer profiles", icon: Users, tone: "green" },
            { key: "growingCrops", title: "Crops growing", note: "Currently in growth", icon: Sprout, tone: "leaf" },
            { key: "resources", title: "Resource types", note: "Tracked in inventory", icon: Boxes, tone: "gold" },
            { key: "harvestRecords", title: "Harvest records", note: "Production entries", icon: Wheat, tone: "clay" }
        ]
    },
    farmer: {
        eyebrow: "YOUR FARM AT A GLANCE",
        title: "Welcome back",
        description: "Keep track of your crops, field work and recorded harvests.",
        stats: [
            { key: "myCrops", title: "My crops", note: "Crops on your farm", icon: Sprout, tone: "leaf" },
            { key: "growingCrops", title: "Growing now", note: "Marked as growing", icon: Activity, tone: "green" },
            { key: "harvestRecords", title: "Harvest records", note: "Your production entries", icon: Wheat, tone: "clay" },
            { key: "activityRecords", title: "Farm activities", note: "Work logged on your farm", icon: ClipboardCheck, tone: "gold" }
        ]
    },
    officer: {
        eyebrow: "COMMUNITY FIELD REPORT",
        title: "Good day",
        description: "Monitor farmer registration, crop growth and production across your community.",
        stats: [
            { key: "farmers", title: "Registered farmers", note: "Farmer profiles", icon: Users, tone: "green" },
            { key: "growingCrops", title: "Crops growing", note: "Currently in growth", icon: Sprout, tone: "leaf" },
            { key: "resources", title: "Resource types", note: "Tracked in inventory", icon: Boxes, tone: "gold" },
            { key: "harvestRecords", title: "Harvest records", note: "Production entries", icon: Wheat, tone: "clay" }
        ]
    }
};

function dateLabel(value) {
    if (!value) {
        return "Date not set";
    }
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value;
    const date = new Date(parsed);
    return Number.isNaN(date.getTime())
        ? "Date not set"
        : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function matchesSearch(values, searchTerm) {
    const needle = searchTerm.trim().toLowerCase();
    return !needle || values.some((value) => String(value || "").toLowerCase().includes(needle));
}

function DataTable({ columns, rows, emptyTitle, emptyDetail, searchTerm }) {
    const filteredRows = rows.filter((row) => matchesSearch(columns.map((column) => row[column.key]), searchTerm));
    if (filteredRows.length === 0) {
        return <EmptyState title={emptyTitle} detail={searchTerm ? "Try a different search term." : emptyDetail} />;
    }

    return (
        <div className="table-responsive dashboard-table-wrap">
            <table className="table dashboard-table align-middle mb-0">
                <thead><tr>{columns.map((column) => <th key={column.key} scope="col">{column.label}</th>)}</tr></thead>
                <tbody>
                    {filteredRows.map((row, index) => (
                        <tr key={row.id || `${row.email || row.crop_name || row.activity_name}-${index}`}>
                            {columns.map((column) => (
                                <td key={column.key}>
                                    {column.render ? column.render(row[column.key], row) : (row[column.key] || "—")}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function CreateUserDialog({ onClose, onCreated, onSignOut }) {
    const [form, setForm] = useState({
        full_name: "",
        email: "",
        password: "",
        role: "farmer",
        phone: "",
        location: ""
    });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    function update(event) {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    }

    async function submit(event) {
        event.preventDefault();
        setError("");
        setSaving(true);
        try {
            await apiRequest("/api/users", {
                token: sessionStorage.getItem("agroconnect_token"),
                method: "POST",
                body: JSON.stringify(form)
            });
            await onCreated();
            onClose();
        } catch (requestError) {
            if (requestError.status === 401) {
                onSignOut();
                return;
            }
            setError(requestError.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
        }}>
            <section className="user-dialog" role="dialog" aria-modal="true" aria-labelledby="create-user-title">
                <div className="dialog-heading">
                    <span className="dialog-icon"><UserRoundPlus size={19} /></span>
                    <button className="dialog-close" type="button" onClick={onClose} aria-label="Close dialog">×</button>
                    <span className="section-eyebrow">PEOPLE &amp; ACCESS</span>
                    <h2 id="create-user-title">Create a user</h2>
                    <p>Set up secure access for a farmer, officer or administrator.</p>
                </div>
                <form className="user-form" onSubmit={submit}>
                    <div className="form-grid">
                        <label>Full name<input name="full_name" value={form.full_name} onChange={update} maxLength="150" autoComplete="name" required /></label>
                        <label>Email address<input name="email" type="email" value={form.email} onChange={update} maxLength="150" autoComplete="email" required /></label>
                        <label>Temporary password<input name="password" type="password" value={form.password} onChange={update} minLength="8" maxLength="72" autoComplete="new-password" required /><small>At least 8 characters.</small></label>
                        <label>Role<select name="role" value={form.role} onChange={update}>
                            <option value="farmer">Farmer</option>
                            <option value="officer">Agricultural officer</option>
                            <option value="admin">Administrator</option>
                        </select></label>
                    </div>
                    {form.role === "farmer" && (
                        <div className="form-grid farmer-fields">
                            <label>Phone number<input name="phone" type="tel" value={form.phone} onChange={update} maxLength="20" required /></label>
                            <label>Farm location<input name="location" value={form.location} onChange={update} maxLength="150" required /></label>
                        </div>
                    )}
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <div className="dialog-actions">
                        <button className="button-secondary" type="button" onClick={onClose}>Cancel</button>
                        <button className="button-primary" type="submit" disabled={saving}>{saving ? "Creating…" : "Create account"}</button>
                    </div>
                </form>
            </section>
        </div>
    );
}

function CreateInvitationDialog({ onClose, onSignOut }) {
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("farmer");
    const [invitationUrl, setInvitationUrl] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [copied, setCopied] = useState(false);

    async function submit(event) {
        event.preventDefault();
        setError("");
        setSaving(true);
        try {
            const result = await apiRequest("/api/users/invitations", {
                token: sessionStorage.getItem("agroconnect_token"),
                method: "POST",
                body: JSON.stringify({ email, role })
            });
            setInvitationUrl(`${window.location.origin}${result.invitation.path}`);
        } catch (requestError) {
            if (requestError.status === 401) {
                onSignOut();
                return;
            }
            setError(requestError.message);
        } finally {
            setSaving(false);
        }
    }

    async function copyInvitation() {
        setError("");
        try {
            await navigator.clipboard.writeText(invitationUrl);
            setCopied(true);
        } catch {
            setError("Copy is unavailable in this browser. Select and copy the invitation link.");
        }
    }

    return (
        <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
        }}>
            <section className="user-dialog" role="dialog" aria-modal="true" aria-labelledby="create-invitation-title">
                <div className="dialog-heading">
                    <span className="dialog-icon"><Link2 size={19} /></span>
                    <button className="dialog-close" type="button" onClick={onClose} aria-label="Close dialog">×</button>
                    <span className="section-eyebrow">PEOPLE &amp; ACCESS</span>
                    <h2 id="create-invitation-title">Invite a new user</h2>
                    <p>Create a private, single-use registration link for a specific email address.</p>
                </div>
                {invitationUrl ? (
                    <div className="user-form invitation-created">
                        <div className="invitation-summary">
                            <strong>Invitation ready</strong>
                            <span>Send this link only to {email}. It expires in 24 hours and can be used once.</span>
                        </div>
                        <label className="form-grid invitation-link-label">
                            Registration link
                            <input readOnly value={invitationUrl} onFocus={(event) => event.target.select()} />
                        </label>
                        {error && <p className="form-error" role="alert">{error}</p>}
                        <div className="dialog-actions">
                            <button className="button-secondary" type="button" onClick={onClose}>Done</button>
                            <button className="button-primary" type="button" onClick={copyInvitation}>
                                <Copy size={15} />{copied ? "Copied" : "Copy link"}
                            </button>
                        </div>
                    </div>
                ) : (
                    <form className="user-form" onSubmit={submit}>
                        <div className="form-grid">
                            <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength="150" autoComplete="email" required /></label>
                            <label>Role<select value={role} onChange={(event) => setRole(event.target.value)}>
                                <option value="farmer">Farmer</option>
                                <option value="officer">Agricultural officer</option>
                                <option value="admin">Administrator</option>
                            </select></label>
                        </div>
                        <p className="invitation-note">The invited person must register using this email. Farmers will also provide their phone number and farm location.</p>
                        {error && <p className="form-error" role="alert">{error}</p>}
                        <div className="dialog-actions">
                            <button className="button-secondary" type="button" onClick={onClose}>Cancel</button>
                            <button className="button-primary" type="submit" disabled={saving}>{saving ? "Creating…" : "Create invitation"}</button>
                        </div>
                    </form>
                )}
            </section>
        </div>
    );
}

export default function DashboardPage({ user, theme, onToggleTheme, onSignOut, onUserUpdate }) {
    const role = user.role;
    const content = roleContent[role];
    const token = sessionStorage.getItem("agroconnect_token");
    const [summary, setSummary] = useState(null);
    const [users, setUsers] = useState([]);
    const [recordData, setRecordData] = useState({
        farmers: [],
        crops: [],
        activities: [],
        production: [],
        resources: [],
        farmerProfile: null
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [showCreateUser, setShowCreateUser] = useState(false);
    const [showCreateInvitation, setShowCreateInvitation] = useState(false);

    async function loadUsers() {
        if (role !== "admin") return;
        const result = await apiRequest("/api/users", { token });
        setUsers(result.users);
    }

    async function loadRecords() {
        const farmerRequest = role === "farmer"
            ? apiRequest("/api/farmers/me", { token })
            : apiRequest("/api/farmers", { token });
        const [crops, activities, production, resources, farmerResult] = await Promise.all([
            apiRequest("/api/crops", { token }),
            apiRequest("/api/activities", { token }),
            apiRequest("/api/production", { token }),
            apiRequest("/api/resources", { token }),
            farmerRequest
        ]);
        setRecordData({
            farmers: role === "farmer" ? [] : farmerResult.records,
            crops: crops.records,
            activities: activities.records,
            production: production.records,
            resources: resources.records,
            farmerProfile: role === "farmer" ? farmerResult.farmer : null
        });
        if (role === "admin") {
            await loadUsers();
        }
    }

    async function refreshDashboard() {
        const result = await apiRequest("/api/dashboard/summary", { token });
        setSummary(result.summary);
        await loadRecords();
    }

    async function saveRecord(path, id, values) {
        try {
            await apiRequest(id ? `${path}/${id}` : path, {
                token,
                method: id ? "PUT" : "POST",
                body: JSON.stringify(values)
            });
            await refreshDashboard();
        } catch (requestError) {
            if (requestError.status === 401) onSignOut();
            throw requestError;
        }
    }

    async function deleteRecord(path, id) {
        try {
            await apiRequest(`${path}/${id}`, { token, method: "DELETE" });
            await refreshDashboard();
        } catch (requestError) {
            if (requestError.status === 401) onSignOut();
            throw requestError;
        }
    }

    async function saveFarmerProfile(path, values) {
        try {
            await apiRequest(path, {
                token,
                method: "PUT",
                body: JSON.stringify(values)
            });
            if (role === "farmer") {
                onUserUpdate({ full_name: values.full_name });
            }
            await refreshDashboard();
        } catch (requestError) {
            if (requestError.status === 401) onSignOut();
            throw requestError;
        }
    }

    useEffect(() => {
        let current = true;
        async function load() {
            setLoading(true);
            setError("");
            try {
                await refreshDashboard();
                if (!current) return;
            } catch (requestError) {
                if (current && requestError.status === 401) {
                    onSignOut();
                } else if (current) {
                    setError(requestError.message);
                }
            } finally {
                if (current) setLoading(false);
            }
        }
        load();
        return () => { current = false; };
    }, [role, token]);

    const activityRows = useMemo(() => (summary?.recentActivities || []).map((item) => ({
        ...item,
        dateLabel: dateLabel(item.activity_date),
        farmerLabel: item.farmer_name || (role === "farmer" ? "My farm" : "Unassigned")
    })), [summary, role]);
    const productionRows = summary?.recentProduction || [];
    const chartRows = (summary?.productionByMonth || []).map((item) => ({
        month: item.month,
        records: Number(item.records)
    }));

    const notifications = [...activityRows.slice(0, 3), ...productionRows.slice(0, 2)];
    const chartVisible = chartRows.some((item) => item.records > 0);

    return (
        <DashboardLayout
            user={user}
            role={role}
            theme={theme}
            onToggleTheme={onToggleTheme}
            searchTerm={searchTerm}
            onSearch={setSearchTerm}
            notifications={notifications}
            onSignOut={onSignOut}
        >
            <section className={`dashboard-welcome dashboard-welcome-${role}`} id={role === "farmer" ? "farm-welcome" : "overview"}>
                <div>
                    <span className="section-eyebrow">{content.eyebrow}</span>
                    <h1>{content.title}, <span>{user.full_name?.split(/\s+/)[0] || "there"}</span></h1>
                    <p>{content.description}</p>
                </div>
                <div className="hero-actions">
                    {role === "admin" && (
                        <button className="button-primary welcome-action" onClick={() => setShowCreateUser(true)}>
                            <CirclePlus size={17} />Create a user
                        </button>
                    )}
                    {role === "farmer" && (
                        <>
                            <a className="hero-action hero-action-primary" href="#crops"><Sprout size={16} />Register a crop</a>
                            <a className="hero-action" href="#activity"><ClipboardCheck size={16} />Log farm activity</a>
                            <a className="hero-action" href="#production"><Wheat size={16} />Record harvest</a>
                        </>
                    )}
                    {role === "officer" && (
                        <>
                            <a className="hero-action hero-action-primary" href="#farmers"><Users size={16} />Review farmers</a>
                            <a className="hero-action" href="#crops"><Sprout size={16} />Monitor crops</a>
                            <a className="hero-action" href="#production"><Wheat size={16} />Review production</a>
                        </>
                    )}
                    {role === "admin" && <a className="hero-action" href="#farmers"><Users size={16} />View farmers</a>}
                </div>
            </section>

            {error && <div className="alert dashboard-alert" role="alert">{error}</div>}
            {loading ? <LoadingState /> : summary && (
                <>
                    <section className="stat-grid" aria-label="Agricultural statistics">
                        {content.stats.map((stat) => (
                            <StatCard
                                key={stat.key}
                                title={stat.title}
                                value={summary[stat.key] ?? 0}
                                note={stat.note}
                                icon={stat.icon}
                                tone={stat.tone}
                            />
                        ))}
                    </section>

                    <section className="dashboard-grid">
                        <article className="surface-card chart-card">
                            <div className="card-heading">
                                <div><h2>Production activity</h2><p>Harvest records across the last six months</p></div>
                                <span className="card-period">Last 6 months</span>
                            </div>
                            {chartVisible ? (
                                <div className="chart-area" role="img" aria-label="Bar chart showing monthly harvest record counts">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={chartRows} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                                            <CartesianGrid stroke={theme === "dark" ? "#34463a" : "#edf1eb"} strokeDasharray="4 4" vertical={false} />
                                            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: theme === "dark" ? "#b1beb3" : "#829087", fontSize: 11 }} />
                                            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: theme === "dark" ? "#9eafa2" : "#9aa49c", fontSize: 10 }} />
                                            <Tooltip cursor={{ fill: theme === "dark" ? "#29382e" : "#f4f7f2" }} contentStyle={{ border: `1px solid ${theme === "dark" ? "#3a4b3e" : "#e6ece4"}`, borderRadius: 9, fontSize: 12, background: theme === "dark" ? "#202c23" : "#fff", color: theme === "dark" ? "#e4eee5" : "#203329" }} />
                                            <Bar dataKey="records" name="Harvest records" fill="#42a865" radius={[6, 6, 0, 0]} maxBarSize={38} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : <EmptyState title="No harvest data yet" detail="Harvest records will appear here as they are recorded." />}
                        </article>
                        <article className="surface-card activity-card">
                            <div className="card-heading">
                                <div><h2>Recent farm activity</h2><p>Latest field records</p></div>
                                <span className="activity-count">{activityRows.length} recent</span>
                            </div>
                            {activityRows.length === 0 ? <EmptyState title="No activity recorded" detail="New farm activities will appear here." /> : (
                                <div className="activity-feed">
                                    {activityRows.filter((item) => matchesSearch([item.activity_name, item.farmerLabel], searchTerm)).map((item) => (
                                        <article className="feed-item" key={item.id}>
                                            <span className="feed-icon"><Sprout size={16} /></span>
                                            <div><strong>{item.activity_name}</strong><span>{item.farmerLabel} · {item.dateLabel}</span></div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </article>
                    </section>

                    {role === "farmer" && (
                        <RecordManager
                            id="overview"
                            title="My farm profile"
                            description="Keep your contact details and farm location up to date."
                            records={recordData.farmerProfile ? [recordData.farmerProfile] : []}
                            columns={[
                                { key: "full_name", label: "Farmer" },
                                { key: "phone", label: "Phone" },
                                { key: "location", label: "Farm location" }
                            ]}
                            fields={[
                                { name: "full_name", label: "Full name", required: true, maxLength: 150 },
                                { name: "phone", label: "Phone number", required: true, maxLength: 20 },
                                { name: "location", label: "Farm location", required: true, maxLength: 150 }
                            ]}
                            canEdit
                            emptyTitle="Farm profile unavailable"
                            emptyDetail="Contact an administrator to connect your account to a farmer profile."
                            onSave={(id, values) => saveFarmerProfile("/api/farmers/me", values)}
                        />
                    )}

                    {role !== "farmer" && (
                        <RecordManager
                            id="farmers"
                            title="Farmers"
                            description="Review and update registered farmer profiles."
                            records={recordData.farmers}
                            searchTerm={searchTerm}
                            columns={[
                                { key: "full_name", label: "Farmer" },
                                { key: "email", label: "Email" },
                                { key: "phone", label: "Phone" },
                                { key: "location", label: "Farm location" }
                            ]}
                            fields={[
                                { name: "full_name", label: "Full name", required: true, maxLength: 150 },
                                { name: "phone", label: "Phone number", required: true, maxLength: 20 },
                                { name: "location", label: "Farm location", required: true, maxLength: 150 }
                            ]}
                            canEdit
                            emptyTitle="No farmer profiles"
                            emptyDetail="Farmer profiles are created when an administrator registers a farmer account."
                            onSave={(id, values) => saveFarmerProfile(`/api/farmers/${id}`, values)}
                        />
                    )}

                    <RecordManager
                        id="crops"
                        title={role === "farmer" ? "My crops" : "Crop records"}
                        description="Register plantings and keep crop growth status current."
                        records={recordData.crops}
                        farmers={recordData.farmers}
                        searchTerm={searchTerm}
                        columns={[
                            { key: "crop_name", label: "Crop" },
                            ...(role === "farmer" ? [] : [{ key: "farmer_name", label: "Farmer" }]),
                            { key: "farm_location", label: "Farm location" },
                            { key: "planting_date", label: "Planting date", render: (value) => dateLabel(value) },
                            { key: "status", label: "Growth status", render: (value) => <StatusBadge status={value} /> }
                        ]}
                        fields={[
                            { name: "crop_name", label: "Crop name", required: true, maxLength: 100 },
                            { name: "planting_date", label: "Planting date", type: "date" },
                            { name: "farm_location", label: "Farm location", defaultValue: recordData.farmerProfile?.location || "", maxLength: 150 },
                            { name: "status", label: "Growth status", defaultValue: "Growing", required: true, maxLength: 50 },
                            ...(role === "farmer" ? [] : [{ name: "farmer_id", label: "Farmer", type: "select" }])
                        ]}
                        canCreate
                        canEdit
                        canDelete
                        emptyTitle="No crops registered"
                        emptyDetail="Use Add to register your first crop."
                        onSave={(id, values) => saveRecord("/api/crops", id, values)}
                        onDelete={(id) => deleteRecord("/api/crops", id)}
                    />

                    <RecordManager
                        id="activity"
                        title={role === "farmer" ? "Farm activity" : "Farm activities"}
                        description="Record field work, dates, and notes for each farm."
                        records={recordData.activities}
                        farmers={recordData.farmers}
                        searchTerm={searchTerm}
                        columns={[
                            { key: "activity_name", label: "Activity" },
                            ...(role === "farmer" ? [] : [{ key: "farmer_name", label: "Farmer" }]),
                            { key: "activity_date", label: "Date", render: (value) => dateLabel(value) },
                            { key: "description", label: "Notes" }
                        ]}
                        fields={[
                            { name: "activity_name", label: "Activity", required: true, maxLength: 100 },
                            { name: "activity_date", label: "Activity date", type: "date", defaultValue: new Date().toISOString().slice(0, 10) },
                            { name: "description", label: "Notes", type: "textarea", maxLength: 5000 },
                            ...(role === "farmer" ? [] : [{ name: "farmer_id", label: "Farmer", type: "select" }])
                        ]}
                        canCreate
                        canEdit
                        canDelete
                        emptyTitle="No farm activities"
                        emptyDetail="Use Add to record your first field activity."
                        onSave={(id, values) => saveRecord("/api/activities", id, values)}
                        onDelete={(id) => deleteRecord("/api/activities", id)}
                    />

                    <RecordManager
                        id="production"
                        title={role === "farmer" ? "Harvest records" : "Production records"}
                        description="Record harvested crop quantities and harvest dates."
                        records={recordData.production}
                        farmers={recordData.farmers}
                        searchTerm={searchTerm}
                        columns={[
                            { key: "crop_name", label: "Crop" },
                            ...(role === "farmer" ? [] : [{ key: "farmer_name", label: "Farmer" }]),
                            { key: "quantity", label: "Quantity", render: (value, row) => `${value} ${row.unit || ""}`.trim() },
                            { key: "harvest_date", label: "Harvest date", render: (value) => dateLabel(value) }
                        ]}
                        fields={[
                            { name: "crop_name", label: "Crop name", required: true, maxLength: 100 },
                            { name: "quantity", label: "Harvest quantity", type: "number", min: "0.01", step: "0.01", required: true },
                            { name: "unit", label: "Unit", defaultValue: "kg", required: true, maxLength: 30 },
                            { name: "harvest_date", label: "Harvest date", type: "date", defaultValue: new Date().toISOString().slice(0, 10) },
                            ...(role === "farmer" ? [] : [{ name: "farmer_id", label: "Farmer", type: "select" }])
                        ]}
                        canCreate
                        canEdit
                        canDelete
                        emptyTitle="No harvest records"
                        emptyDetail="Use Add to record a harvest."
                        onSave={(id, values) => saveRecord("/api/production", id, values)}
                        onDelete={(id) => deleteRecord("/api/production", id)}
                    />

                    <RecordManager
                        id="resources"
                        title="Agricultural resources"
                        description="Track available inputs and equipment quantities."
                        records={recordData.resources}
                        searchTerm={searchTerm}
                        columns={[
                            { key: "resource_name", label: "Resource" },
                            { key: "quantity", label: "Quantity" },
                            { key: "unit", label: "Unit" },
                            { key: "created_at", label: "Added", render: (value) => dateLabel(value) }
                        ]}
                        fields={[
                            { name: "resource_name", label: "Resource name", required: true, maxLength: 100 },
                            { name: "quantity", label: "Quantity", type: "number", min: "0", step: "1", required: true },
                            { name: "unit", label: "Unit", maxLength: 30 }
                        ]}
                        canCreate={role !== "farmer"}
                        canEdit={role !== "farmer"}
                        canDelete={role !== "farmer"}
                        emptyTitle="No resources tracked"
                        emptyDetail={role === "farmer" ? "Available resources will appear here." : "Use Add to record the first resource."}
                        onSave={(id, values) => saveRecord("/api/resources", id, values)}
                        onDelete={(id) => deleteRecord("/api/resources", id)}
                    />

                    {role === "admin" && (
                        <section className="surface-card data-card" id="user-management">
                            <div className="card-heading">
                                <div><h2>User management</h2><p>Review accounts and their workspace roles</p></div>
                                <div className="card-heading-actions">
                                    <button className="button-secondary button-compact" onClick={() => setShowCreateInvitation(true)}><Link2 size={15} />Invite user</button>
                                    <button className="button-secondary button-compact" onClick={() => setShowCreateUser(true)}><UserRoundPlus size={16} />Add user</button>
                                </div>
                            </div>
                            <DataTable
                                columns={[
                                    { key: "full_name", label: "Name" },
                                    { key: "email", label: "Email" },
                                    { key: "role", label: "Role", render: (value) => ({ admin: "Administrator", farmer: "Farmer", officer: "Agricultural officer" }[value] || value) },
                                    { key: "status", label: "Status", render: (value) => <StatusBadge status={value} /> },
                                    { key: "created_at", label: "Joined", render: (value) => dateLabel(value) }
                                ]}
                                rows={users}
                                emptyTitle="No user accounts"
                                emptyDetail="Create an account to invite a farmer or officer."
                                searchTerm={searchTerm}
                            />
                        </section>
                    )}
                </>
            )}

            {showCreateUser && <CreateUserDialog onClose={() => setShowCreateUser(false)} onCreated={refreshDashboard} onSignOut={onSignOut} />}
            {showCreateInvitation && <CreateInvitationDialog onClose={() => setShowCreateInvitation(false)} onSignOut={onSignOut} />}
        </DashboardLayout>
    );
}
