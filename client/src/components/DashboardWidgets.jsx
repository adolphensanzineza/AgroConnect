import React from "react";
import { ArrowDownRight, ArrowUpRight, CircleHelp } from "lucide-react";

export function StatCard({ title, value, note, icon: Icon, tone }) {
    return (
        <article className={`stat-card stat-${tone}`}>
            <div className="stat-card-top">
                <span className="stat-icon"><Icon size={19} strokeWidth={1.8} /></span>
                <button className="stat-info" type="button" aria-label={`${title} details`} title={note}><CircleHelp size={15} /></button>
            </div>
            <span className="stat-title">{title}</span>
            <strong className="stat-value">{value ?? "—"}</strong>
            <span className="stat-note">{note}</span>
        </article>
    );
}

export function LoadingState({ label = "Loading your agricultural data…" }) {
    return <div className="loading-state" role="status"><span className="loading-spinner" />{label}</div>;
}

export function EmptyState({ title, detail }) {
    return <div className="empty-state"><span className="empty-state-icon"><ArrowUpRight size={18} /></span><strong>{title}</strong><span>{detail}</span></div>;
}

export function StatusBadge({ status }) {
    const active = String(status || "").toLowerCase() === "active" || String(status || "").toLowerCase() === "growing";
    return <span className={`status-badge ${active ? "status-positive" : "status-neutral"}`}><span />{status || "Not set"}</span>;
}

export function TrendMark({ positive = true, children }) {
    const Icon = positive ? ArrowUpRight : ArrowDownRight;
    return <span className={`trend-mark ${positive ? "trend-positive" : "trend-negative"}`}><Icon size={13} />{children}</span>;
}
