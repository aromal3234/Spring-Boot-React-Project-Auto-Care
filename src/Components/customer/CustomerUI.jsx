import "../../styles/customer.css";

export function CustomerPageHeader({ actionLabel, description, onAction, title }) {
    return (
        <div className="customer-page-heading">
            <div>
                <span className="customer-eyebrow">CUSTOMER SERVICES</span>
                <h2>{title}</h2>
                <p>{description}</p>
            </div>
            {actionLabel && (
                <button className="btn customer-primary-button" onClick={onAction} type="button">
                    <span aria-hidden="true">+</span>
                    {actionLabel}
                </button>
            )}
        </div>
    );
}

export function CustomerNotice({ children }) {
    return (
        <div className="customer-api-notice" role="status">
            <span aria-hidden="true">i</span>
            <p>{children}</p>
        </div>
    );
}

export function CustomerDataPanel({ columns, description, emptyTitle, title }) {
    return (
        <section className="customer-panel">
            <div className="customer-panel-heading">
                <h3>{title}</h3>
                <span>Live data pending</span>
            </div>
            <div className="table-responsive">
                <table className="table customer-table align-middle mb-0">
                    <thead>
                        <tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="customer-empty-cell" colSpan={columns.length}>
                                <span aria-hidden="true" className="customer-empty-icon">—</span>
                                <strong>{emptyTitle}</strong>
                                <span>{description}</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    );
}

export function CustomerModal({ children, onClose, title }) {
    return (
        <div className="customer-modal-backdrop" onMouseDown={onClose}>
            <section
                aria-labelledby="customer-modal-title"
                aria-modal="true"
                className="customer-modal"
                onMouseDown={(event) => event.stopPropagation()}
                role="dialog"
            >
                <div className="customer-modal-heading">
                    <h2 id="customer-modal-title">{title}</h2>
                    <button aria-label="Close dialog" className="customer-modal-close" onClick={onClose} type="button">
                        ×
                    </button>
                </div>
                {children}
            </section>
        </div>
    );
}
