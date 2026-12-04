import React, { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { EmptyState } from "./DashboardWidgets.jsx";

function matchesSearch(row, columns, searchTerm) {
    const needle = searchTerm.trim().toLowerCase();
    return !needle || columns.some((column) =>
        String(row[column.key] || "").toLowerCase().includes(needle)
    );
}

function displayFieldValue(record, field) {
    const value = record?.[field.name] ?? field.defaultValue ?? "";
    if (field.type === "date" && value) {
        return String(value).slice(0, 10);
    }
    return String(value);
}

function RecordDialog({ title, fields, record, farmers, onClose, onSave }) {
    const [values, setValues] = useState(() => Object.fromEntries(
        fields.map((field) => [field.name, displayFieldValue(record, field)])
    ));
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    async function submit(event) {
        event.preventDefault();
        setError("");
        setSaving(true);
        try {
            await onSave(values);
            onClose();
        } catch (requestError) {
            setError(requestError.message || "Unable to save this record.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
        }}>
            <section className="user-dialog" role="dialog" aria-modal="true" aria-labelledby="record-dialog-title">
                <div className="dialog-heading">
                    <span className="section-eyebrow">AGRICULTURAL RECORDS</span>
                    <button className="dialog-close" type="button" onClick={onClose} aria-label="Close dialog">×</button>
                    <h2 id="record-dialog-title">{record ? `Edit ${title}` : `Add ${title}`}</h2>
                    <p>Enter the details below. Changes are saved to the AgroConnect database.</p>
                </div>
                <form className="user-form" onSubmit={submit}>
                    <div className="form-grid">
                        {fields.map((field) => {
                            const id = `record-${field.name}`;
                            const options = field.name === "farmer_id"
                                ? farmers.map((farmer) => ({ value: farmer.id, label: farmer.full_name }))
                                : field.options || [];
                            return (
                                <label key={field.name} htmlFor={id} className={field.type === "textarea" ? "form-field-wide" : undefined}>
                                    {field.label}
                                    {field.type === "select" ? (
                                        <select
                                            id={id}
                                            value={values[field.name]}
                                            onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
                                            required={field.required}
                                        >
                                            {!field.required && <option value="">Not assigned</option>}
                                            {options.map((option) => (
                                                <option key={option.value} value={option.value}>{option.label}</option>
                                            ))}
                                        </select>
                                    ) : field.type === "textarea" ? (
                                        <textarea
                                            id={id}
                                            value={values[field.name]}
                                            onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
                                            maxLength={field.maxLength}
                                            required={field.required}
                                            rows="4"
                                        />
                                    ) : (
                                        <input
                                            id={id}
                                            type={field.type || "text"}
                                            value={values[field.name]}
                                            onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
                                            maxLength={field.maxLength}
                                            min={field.min}
                                            max={field.max}
                                            step={field.step}
                                            required={field.required}
                                        />
                                    )}
                                </label>
                            );
                        })}
                    </div>
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <div className="dialog-actions">
                        <button className="button-secondary" type="button" onClick={onClose}>Cancel</button>
                        <button className="button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save record"}</button>
                    </div>
                </form>
            </section>
        </div>
    );
}

export default function RecordManager({
    id,
    title,
    description,
    records = [],
    columns,
    fields = [],
    farmers = [],
    searchTerm = "",
    canCreate = false,
    canEdit = false,
    canDelete = false,
    emptyTitle,
    emptyDetail,
    onSave,
    onDelete
}) {
    const [editing, setEditing] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [error, setError] = useState("");

    async function save(values) {
        setError("");
        try {
            await onSave(editing?.id, values);
        } catch (requestError) {
            setError(requestError.message || "Unable to save this record.");
            throw requestError;
        }
    }

    async function remove(record) {
        if (!window.confirm(`Delete this ${title.toLowerCase()} record? This cannot be undone.`)) {
            return;
        }
        setError("");
        try {
            await onDelete(record.id);
        } catch (requestError) {
            setError(requestError.message || "Unable to delete this record.");
        }
    }

    const visibleRecords = records.filter((record) => matchesSearch(record, columns, searchTerm));

    return (
        <section className="surface-card data-card record-manager" id={id}>
            <div className="card-heading">
                <div><h2>{title}</h2><p>{description}</p></div>
                {canCreate && (
                    <button
                        className="button-primary button-compact"
                        type="button"
                        onClick={() => { setEditing(null); setDialogOpen(true); }}
                    >
                        <Plus size={15} />Add {title.replace(/^My /, "").replace(/ records?$/i, "")}
                    </button>
                )}
            </div>
            {error && <div className="alert dashboard-alert" role="alert">{error}</div>}
            {visibleRecords.length === 0 ? (
                <EmptyState
                    title={emptyTitle || `No ${title.toLowerCase()} yet`}
                    detail={searchTerm ? "Try a different search term." : emptyDetail || "New records will appear here."}
                />
            ) : (
                <div className="table-responsive dashboard-table-wrap">
                    <table className="table dashboard-table align-middle mb-0">
                        <thead>
                            <tr>
                                {columns.map((column) => <th key={column.key} scope="col">{column.label}</th>)}
                                {(canEdit || canDelete) && <th scope="col">Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {visibleRecords.map((record) => (
                                <tr key={record.id}>
                                    {columns.map((column) => (
                                        <td key={column.key}>
                                            {column.render ? column.render(record[column.key], record) : (record[column.key] || "—")}
                                        </td>
                                    ))}
                                    {(canEdit || canDelete) && (
                                        <td>
                                            <div className="table-actions">
                                                {canEdit && (
                                                    <button
                                                        className="table-action"
                                                        type="button"
                                                        onClick={() => { setEditing(record); setDialogOpen(true); }}
                                                        aria-label={`Edit ${title} record`}
                                                        title="Edit"
                                                    ><Pencil size={14} /></button>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        className="table-action table-action-danger"
                                                        type="button"
                                                        onClick={() => remove(record)}
                                                        aria-label={`Delete ${title} record`}
                                                        title="Delete"
                                                    ><Trash2 size={14} /></button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {dialogOpen && (
                <RecordDialog
                    title={title.replace(/^My /, "").replace(/ records?$/i, "")}
                    fields={fields}
                    record={editing}
                    farmers={farmers}
                    onClose={() => setDialogOpen(false)}
                    onSave={save}
                />
            )}
        </section>
    );
}
