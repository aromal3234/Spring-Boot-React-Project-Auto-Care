import "../../styles/admin.css";

export function AdminPageHeader({ actionLabel, description, onAction, title }) {
    return (
        <div className="admin-page-heading">
            <div>
                <div className="admin-eyebrow">ADMINISTRATION</div>
                <h2>{title}</h2>
                <p>{description}</p>
            </div>
            {actionLabel && (
                <button className="btn admin-primary-button" onClick={onAction} type="button">
                    <span aria-hidden="true" className="admin-button-plus">+</span>
                    {actionLabel}
                </button>
            )}
        </div>
    );
}

export function AdminDataPanel({
    children,
    columns,
    emptyDescription,
    emptyTitle,
    error,
    isLoading,
    renderRow,
    rows = [],
    countLabel,
    title,
}) {
    return (
        <section className="admin-panel">
            {title && (
                <div className="admin-panel-heading">
                    <h3>{title}</h3>
                    <span className="admin-count-label">
                        {countLabel || (isLoading ? "Loading" : error ? "Unavailable" : `${rows.length} records`)}
                    </span>
                </div>
            )}
            {children}
            <div className="table-responsive">
                <table className="table admin-table align-middle mb-0">
                    <thead>
                        <tr>
                            {columns.map((column) => <th key={column}>{column}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td className="admin-table-message" colSpan={columns.length}>Loading records...</td></tr>
                        ) : error ? (
                            <tr><td className="admin-table-error" colSpan={columns.length} role="alert">{error}</td></tr>
                        ) : rows.length && renderRow ? (
                            rows.map(renderRow)
                        ) : (
                            <tr>
                                <td className="admin-empty-cell" colSpan={columns.length}>
                                    <span aria-hidden="true" className="admin-empty-mark">—</span>
                                    <strong>{emptyTitle}</strong>
                                    <span>{emptyDescription}</span>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

export function AdminModal({ children, onClose, title }) {
    return (
        <div className="admin-modal-backdrop" onMouseDown={onClose}>
            <section
                aria-labelledby="admin-modal-title"
                aria-modal="true"
                className="admin-modal"
                onMouseDown={(event) => event.stopPropagation()}
                role="dialog"
            >
                <div className="admin-modal-heading">
                    <h2 id="admin-modal-title">{title}</h2>
                    <button aria-label="Close dialog" className="admin-modal-close" onClick={onClose} type="button">
                        ×
                    </button>
                </div>
                {children}
            </section>
        </div>
    );
}
