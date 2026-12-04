import React, { useEffect, useRef, useState } from "react";
import {
    Bell,
    Boxes,
    ChevronDown,
    CircleUserRound,
    ClipboardList,
    LayoutDashboard,
    LogOut,
    Menu,
    Moon,
    Search,
    Sprout,
    Sun,
    Users,
    Wheat,
    X
} from "lucide-react";

const roleLabels = {
    admin: "Administrator",
    farmer: "Farmer",
    officer: "Agricultural officer"
};

const navigation = {
    admin: [
        { label: "Overview", href: "#overview", icon: LayoutDashboard },
        { label: "User management", href: "#user-management", icon: Users },
        { label: "Farmers", href: "#farmers", icon: Users },
        { label: "Crops", href: "#crops", icon: Sprout },
        { label: "Field activity", href: "#activity", icon: ClipboardList },
        { label: "Production", href: "#production", icon: Wheat },
        { label: "Resources", href: "#resources", icon: Boxes }
    ],
    farmer: [
        { label: "My farm", href: "#overview", icon: LayoutDashboard },
        { label: "My crops", href: "#crops", icon: Sprout },
        { label: "Farm activity", href: "#activity", icon: ClipboardList },
        { label: "Harvest records", href: "#production", icon: Wheat },
        { label: "Resources", href: "#resources", icon: Boxes }
    ],
    officer: [
        { label: "Field overview", href: "#overview", icon: LayoutDashboard },
        { label: "Farmers", href: "#farmers", icon: Users },
        { label: "Crops", href: "#crops", icon: Sprout },
        { label: "Farm activity", href: "#activity", icon: ClipboardList },
        { label: "Production", href: "#production", icon: Wheat },
        { label: "Resources", href: "#resources", icon: Boxes }
    ]
};

function initials(name = "") {
    return name.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
}

export default function DashboardLayout({
    user,
    role,
    theme,
    onToggleTheme,
    searchTerm,
    onSearch,
    notifications = [],
    onSignOut,
    children
}) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [activeHash, setActiveHash] = useState("#overview");
    const searchInput = useRef(null);
    const displayName = user?.full_name || roleLabels[role];

    useEffect(() => {
        function updateActiveLink() {
            setActiveHash(window.location.hash || "#overview");
        }

        function focusSearch(event) {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                searchInput.current?.focus();
            }
        }

        updateActiveLink();
        window.addEventListener("hashchange", updateActiveLink);
        window.addEventListener("keydown", focusSearch);
        return () => {
            window.removeEventListener("hashchange", updateActiveLink);
            window.removeEventListener("keydown", focusSearch);
        };
    }, []);

    return (
        <div className={`workspace ${collapsed ? "workspace-collapsed" : ""}`}>
            {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
            <aside className={`workspace-sidebar ${mobileOpen ? "sidebar-open" : ""}`} aria-label="Workspace navigation">
                <a className="workspace-brand" href="#overview" aria-label="AgroConnect dashboard">
                    <span className="brand-symbol"><Sprout size={21} strokeWidth={2.2} /></span>
                    {!collapsed && <span>Agro<span>Connect</span></span>}
                </a>
                <div className="workspace-label">{collapsed ? "MENU" : "WORKSPACE"}</div>
                <nav className="workspace-nav">
                    {navigation[role].map(({ label, href, icon: Icon }) => (
                        <a
                            className={`workspace-nav-link ${activeHash === href ? "is-active" : ""}`}
                            href={href}
                            key={label}
                            title={collapsed ? label : undefined}
                            aria-current={activeHash === href ? "location" : undefined}
                            onClick={() => setMobileOpen(false)}
                        >
                            <Icon size={18} strokeWidth={1.8} />
                            {!collapsed && <span>{label}</span>}
                        </a>
                    ))}
                </nav>
                {!collapsed && (
                    <div className="sidebar-note">
                        <span className="sidebar-note-icon"><Sprout size={17} /></span>
                        <div><strong>Growing together</strong><span>Better records. Better harvests.</span></div>
                    </div>
                )}
                <div className="sidebar-bottom">
                    <button className="collapse-button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
                        {collapsed ? <Menu size={17} /> : <X size={16} />}
                        {!collapsed && <span>Collapse menu</span>}
                    </button>
                    <div className="sidebar-user">
                        <span className="avatar">{initials(displayName)}</span>
                        {!collapsed && <span className="sidebar-user-copy"><strong>{displayName}</strong><span>{roleLabels[role]}</span></span>}
                    </div>
                    {!collapsed && <button className="sidebar-signout" onClick={onSignOut}><LogOut size={16} />Sign out</button>}
                </div>
            </aside>

            <div className="workspace-main">
                <header className="workspace-topbar">
                    <div className="topbar-leading">
                        <button className="mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
                        <span className="topbar-context">AgroConnect <span>/</span> {roleLabels[role]}</span>
                    </div>
                    <label className="global-search">
                        <Search size={17} />
                        <input
                            ref={searchInput}
                            type="search"
                            value={searchTerm}
                            onChange={(event) => onSearch(event.target.value)}
                            placeholder="Search this dashboard"
                            aria-label="Search dashboard records"
                        />
                        <kbd>⌘ K</kbd>
                    </label>
                    <div className="topbar-actions">
                        <button
                            className="icon-button theme-toggle"
                            type="button"
                            onClick={onToggleTheme}
                            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                            aria-pressed={theme === "dark"}
                            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                        >
                            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                        </button>
                        <div className="popover-anchor">
                            <button
                                className={`icon-button ${notificationsOpen ? "is-active" : ""}`}
                                onClick={() => { setNotificationsOpen((value) => !value); setProfileOpen(false); }}
                                aria-label="Show recent field updates"
                                aria-expanded={notificationsOpen}
                            >
                                <Bell size={18} />
                                {notifications.length > 0 && <span className="notification-dot" />}
                            </button>
                            {notificationsOpen && (
                                <div className="topbar-popover notification-popover">
                                    <div className="popover-heading"><strong>Latest field updates</strong><span>{notifications.length}</span></div>
                                    {notifications.length === 0
                                        ? <p className="popover-empty">No recent updates to show.</p>
                                        : notifications.slice(0, 4).map((item) => (
                                            <div className="notification-item" key={`${item.id}-${item.activity_name || item.crop_name}`}>
                                                <span className="notification-mark"><Sprout size={15} /></span>
                                                <span><strong>{item.activity_name || `${item.crop_name} harvest`}</strong><small>{item.farmer_name || "Your farm"}</small></span>
                                            </div>
                                        ))}
                                </div>
                            )}
                        </div>
                        <div className="popover-anchor">
                            <button
                                className="profile-menu-button"
                                onClick={() => { setProfileOpen((value) => !value); setNotificationsOpen(false); }}
                                aria-expanded={profileOpen}
                            >
                                <span className="avatar avatar-small">{initials(displayName)}</span>
                                <span className="profile-menu-copy"><strong>{displayName}</strong><small>{roleLabels[role]}</small></span>
                                <ChevronDown size={15} />
                            </button>
                            {profileOpen && (
                                <div className="topbar-popover profile-popover">
                                    <div className="profile-popover-title"><CircleUserRound size={17} /><span>{user?.email}</span></div>
                                    <div className="profile-role">{roleLabels[role]}</div>
                                    <button className="popover-signout" onClick={onSignOut}><LogOut size={15} />Sign out</button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>
                <main className="workspace-content">
                    <div className="content-inner">{children}</div>
                    <footer className="workspace-footer"><span>AgroConnect</span><span>Rooted in community. Growing for tomorrow.</span></footer>
                </main>
            </div>
        </div>
    );
}
