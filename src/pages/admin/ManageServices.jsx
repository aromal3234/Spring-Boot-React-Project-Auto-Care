import { useMemo, useState } from "react";
import DashboardLayout from "../../Components/common/DashboardLayout";
import useApiList from "../../Components/admin/useApiList";
import { AdminDataPanel, AdminModal, AdminPageHeader } from "../../Components/admin/AdminUI";
import {
    createService,
    deactivateService,
    getServices,
    updateService,
} from "../../Services/serviceService";

function ManageServices() {
    const { items, isLoading, error, refresh } = useApiList(getServices);
    const [searchText, setSearchText] = useState("");
    const [dialog, setDialog] = useState(null);
    const [formError, setFormError] = useState("");
    const [actionError, setActionError] = useState("");
    const filteredServices = useMemo(() => {
        const query = searchText.trim().toLowerCase();
        return query
            ? items.filter((service) => service.serviceName?.toLowerCase().includes(query))
            : items;
    }, [items, searchText]);

    function openDialog(mode, service = null) {
        setFormError("");
        setDialog({ mode, service });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setFormError("");
        const values = Object.fromEntries(new FormData(event.currentTarget).entries());
        const payload = {
            serviceName: values.serviceName.trim(),
            description: values.description.trim(),
            price: Number(values.price),
            estimatedDuration: Number(values.estimatedDuration),
            isActive: values.isActive === "on",
        };

        try {
            if (dialog.mode === "create") {
                await createService(payload);
            } else {
                await updateService(dialog.service.serviceId, payload);
            }
            setDialog(null);
            await refresh();
        } catch (requestError) {
            setFormError(requestError?.message || "Unable to save service details.");
        }
    }

    async function handleDeactivate(service) {
        if (!window.confirm(`Deactivate ${service.serviceName}?`)) {
            return;
        }
        setActionError("");
        try {
            await deactivateService(service.serviceId);
            await refresh();
        } catch (requestError) {
            setActionError(requestError?.message || "Unable to deactivate this service.");
        }
    }

    return (
        <DashboardLayout pageTitle="Services">
            <AdminPageHeader
                actionLabel="Add service"
                description="Maintain the service catalog and the details customers see when booking."
                onAction={() => openDialog("create")}
                title="Manage services"
            />
            {actionError && <p className="admin-form-error mb-3" role="alert">{actionError}</p>}
            <AdminDataPanel
                columns={["Service", "Price", "Duration", "Availability", "Actions"]}
                emptyDescription="Add a service or check the backend connection."
                emptyTitle="No service records found"
                error={error}
                isLoading={isLoading}
                renderRow={(service) => (
                    <tr key={service.serviceId}>
                        <td>
                            <strong className="admin-record-name">{service.serviceName}</strong>
                            <small className="admin-record-subtitle">{service.description}</small>
                        </td>
                        <td>{service.price}</td>
                        <td>{service.estimatedDuration} min</td>
                        <td>
                            <span className={`admin-status-badge ${service.isActive ? "status-completed" : "status-cancelled"}`}>
                                {service.isActive ? "Available" : "Unavailable"}
                            </span>
                        </td>
                        <td>
                            <div className="admin-row-actions">
                                <button className="admin-text-button" onClick={() => openDialog("view", service)} type="button">View</button>
                                <button className="admin-text-button" onClick={() => openDialog("edit", service)} type="button">Edit</button>
                                {service.isActive && (
                                    <button className="admin-text-button admin-danger-button" onClick={() => handleDeactivate(service)} type="button">Deactivate</button>
                                )}
                            </div>
                        </td>
                    </tr>
                )}
                rows={filteredServices}
                title="Service catalog"
            >
                <div className="admin-table-toolbar">
                    <label className="admin-search">
                        <span aria-hidden="true">⌕</span>
                        <input
                            aria-label="Search services"
                            onChange={(event) => setSearchText(event.target.value)}
                            placeholder="Search services"
                            type="search"
                            value={searchText}
                        />
                    </label>
                </div>
            </AdminDataPanel>

            {dialog?.mode === "view" && (
                <AdminModal onClose={() => setDialog(null)} title="Service details">
                    <dl className="admin-detail-list">
                        <dt>Service</dt><dd>{dialog.service.serviceName}</dd>
                        <dt>Description</dt><dd>{dialog.service.description || "—"}</dd>
                        <dt>Price</dt><dd>{dialog.service.price}</dd>
                        <dt>Estimated duration</dt><dd>{dialog.service.estimatedDuration} minutes</dd>
                        <dt>Availability</dt><dd>{dialog.service.isActive ? "Available" : "Unavailable"}</dd>
                    </dl>
                </AdminModal>
            )}

            {(dialog?.mode === "create" || dialog?.mode === "edit") && (
                <AdminModal
                    onClose={() => setDialog(null)}
                    title={dialog.mode === "create" ? "Add service" : "Edit service"}
                >
                    <form className="admin-modal-form" onSubmit={handleSubmit}>
                        <div className="admin-form-field">
                            <label htmlFor="service-name">Service name</label>
                            <input className="form-control" defaultValue={dialog.service?.serviceName || ""} id="service-name" name="serviceName" required />
                        </div>
                        <div className="admin-form-field">
                            <label htmlFor="service-description">Description</label>
                            <textarea className="form-control" defaultValue={dialog.service?.description || ""} id="service-description" name="description" required rows="3" />
                        </div>
                        <div className="admin-form-grid">
                            <div className="admin-form-field">
                                <label htmlFor="service-price">Price</label>
                                <input className="form-control" defaultValue={dialog.service?.price ?? ""} id="service-price" min="0" name="price" required step="0.01" type="number" />
                            </div>
                            <div className="admin-form-field">
                                <label htmlFor="service-duration">Estimated duration (minutes)</label>
                                <input className="form-control" defaultValue={dialog.service?.estimatedDuration ?? ""} id="service-duration" min="1" name="estimatedDuration" required type="number" />
                            </div>
                        </div>
                        <label className="admin-checkbox-field">
                            <input defaultChecked={dialog.service?.isActive ?? true} name="isActive" type="checkbox" />
                            <span>Service is available</span>
                        </label>
                        {formError && <p className="admin-form-error" role="alert">{formError}</p>}
                        <div className="admin-modal-actions">
                            <button className="btn admin-secondary-button" onClick={() => setDialog(null)} type="button">Cancel</button>
                            <button className="btn admin-primary-button" type="submit">{dialog.mode === "create" ? "Add service" : "Save changes"}</button>
                        </div>
                    </form>
                </AdminModal>
            )}
        </DashboardLayout>
    );
}

export default ManageServices;
