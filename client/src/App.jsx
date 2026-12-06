import React, { lazy, Suspense, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { apiRequest, dashboardPath } from "./api.js";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));

function readStoredUser() {
    try {
        return JSON.parse(sessionStorage.getItem("agroconnect_user") || "null");
    } catch {
        return null;
    }
}

function ProtectedRoute({ user, role, children }) {
    if (!sessionStorage.getItem("agroconnect_token") || !user) {
        return <Navigate to="/" replace />;
    }
    if (user.role !== role) {
        return <Navigate to={dashboardPath(user.role)} replace />;
    }
    return children;
}

export default function App() {
    const [user, setUser] = useState(readStoredUser);
    const [theme, setTheme] = useState(() => (
        window.localStorage.getItem("agroconnect_theme") === "dark" ? "dark" : "light"
    ));

    function toggleTheme() {
        const nextTheme = theme === "dark" ? "light" : "dark";
        window.localStorage.setItem("agroconnect_theme", nextTheme);
        setTheme(nextTheme);
    }

    async function signIn(credentials) {
        const result = await apiRequest("/api/auth/login", {
            method: "POST",
            body: JSON.stringify(credentials)
        });
        sessionStorage.setItem("agroconnect_token", result.token);
        sessionStorage.setItem("agroconnect_user", JSON.stringify(result.user));
        setUser(result.user);
    }

    function signOut() {
        sessionStorage.removeItem("agroconnect_token");
        sessionStorage.removeItem("agroconnect_user");
        setUser(null);
    }

    function updateUser(updatedFields) {
        setUser((current) => {
            const next = { ...current, ...updatedFields };
            sessionStorage.setItem("agroconnect_user", JSON.stringify(next));
            return next;
        });
    }

    return (
        <div data-theme={theme}>
            <BrowserRouter>
                <Routes>
                    <Route
                        path="/"
                        element={user
                            ? <Navigate to={dashboardPath(user.role)} replace />
                            : <LoginPage theme={theme} onToggleTheme={toggleTheme} onSignIn={signIn} />}
                    />
                    <Route
                        path="/register"
                        element={user
                            ? <Navigate to={dashboardPath(user.role)} replace />
                            : <RegisterPage theme={theme} onToggleTheme={toggleTheme} />}
                    />
                    {["admin", "farmer", "officer"].map((role) => (
                        <Route
                            key={role}
                            path={`/dashboard/${role}`}
                            element={
                                <ProtectedRoute user={user} role={role}>
                                    <Suspense fallback={<div className="loading-state"><span className="loading-spinner" />Loading your workspace…</div>}>
                                        <DashboardPage
                                            user={user}
                                            theme={theme}
                                            onToggleTheme={toggleTheme}
                                            onSignOut={signOut}
                                            onUserUpdate={updateUser}
                                        />
                                    </Suspense>
                                </ProtectedRoute>
                            }
                        />
                    ))}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </div>
    );
}
