import { useMemo, useState } from "react";
import DashboardLayout from "../../Components/common/DashboardLayout";
import useApiList from "../../Components/admin/useApiList";
import { AdminDataPanel, AdminModal, AdminPageHeader } from "../../Components/admin/AdminUI";
import {
    createMechanic,
    deactivateMechanic,
    getMechanics,
    updateMechanic,
} from "../../Services/mechanicService";

function ManageMechanics() {
    const { items, isLoading, error, refresh } = useApiList(getMechanics);
    const [searchText, setSearchText] = useState("");
    const [dialog, setDialog] = useState(null);
    const [formError, setFormError] = useState("");
    const [actionError, setActionError] = useState("");
    const filteredMechanics = useMemo(() => {
        const query = searchText.trim().toLowerCase();
        if (!query) {
            return items;
        }
        return items.filter((mechanic) => (
            [mechanic.mechanicName, mechanic.loginId, mechanic.email, mechanic.phone]
                .some((value) => value?.toLowerCase().includes(query))
        ));
    }, [items, searchText]);

    function openDialog(mode, mechanic = null) {
        setFormError("");
        setDialog({ mode, mechanic });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setFormError("");
        const values = Object.fromEntries(new FormData(event.currentTarget).entries());
        const payload = {
            mechanicName: values.mechanicName.trim(),
            phone: values.phone.trim(),
            specialization: values.specialization.trim(),
            experienceYears: Number(values.experienceYears),
        };

        try {
            if (dialog.mode === "create") {
                await createMechanic({
                    ...payload,
                    loginId: values.loginId.trim(),
                    temporaryPassword: values.temporaryPassword,
                    email: values.email.trim(),
                });
            } else {
                await updateMechanic(dialog.mechanic.mechanicId, {
                    ...payload,
                    availabilityStatus: values.availabilityStatus,
                    joiningDate: values.joiningDate,
                });
            }
            setDialog(null);
            await refresh();
        } catch (requestError) {
            setFormError(requestError?.message || "Unable to save mechanic details.");
        }
    }

    async function handleDeactivate(mechanic) {
        const confirmed = window.confirm(`Deactivate ${mechanic.mechanicName}?`);
        if (!confirmed) {
            return;
        }
        setActionError("");
        try {
            await deactivateMechanic(mechanic.mechanicId);
            await refresh();
        } catch (requestError) {
            setActionError(requestError?.message || "Unable to deactivate this mechanic.");
        }
    }

    return (
        <DashboardLayout pageTitle="Mechanics">
            <AdminPageHeader
                actionLabel="Add mechanic"
                description="Create mechanic accounts and manage your service team."
                onAction={() => openDialog("create")}
                title="Manage mechanics"
            />
            {actionError && <p className="admin-form-error mb-3" role="alert">{actionError}</p>}
            <AdminDataPanel
                columns={["Mechanic", "Login ID", "Phone", "Specialization", "Availability", "Actions"]}
                emptyDescription="Add a mechanic account or check the backend connection."
                emptyTitle="No mechanic records found"
                error={error}
                isLoading={isLoading}
                renderRow={(mechanic) => (
                    <tr key={mechanic.mechanicId}>
                        <td>
                            <strong className="admin-record-name">{mechanic.mechanicName}</strong>
                            <small className="admin-record-subtitle">{mechanic.email}</small>
                        </td>
                        <td>{mechanic.loginId || "—"}</td>
                        <td>{mechanic.phone || "—"}</td>
                        <td>{mechanic.specialization || "—"}</td>
                        <td>
                            <span className={`admin-status-badge ${mechanic.availabilityStatus === "AVAILABLE" ? "status-completed" : "status-cancelled"}`}>
                                {mechanic.availabilityStatus || "—"}
                            </span>
                        </td>
                        <td>
                            <div className="admin-row-actions">
                                <button className="admin-text-button" onClick={() => openDialog("view", mechanic)} type="button">View</button>
                                <button className="admin-text-button" onClick={() => openDialog("edit", mechanic)} type="button">Edit</button>
                                {mechanic.isActive !== false && (
                                    <button className="admin-text-button admin-danger-button" onClick={() => handleDeactivate(mechanic)} type="button">Deactivate</button>
                                )}
                            </div>
                        </td>
                    </tr>
                )}
                rows={filteredMechanics}
                title="Mechanic directory"
            >
                <div className="admin-table-toolbar">
                    <label className="admin-search">
                        <span aria-hidden="true">⌕</span>
                        <input
                            aria-label="Search mechanics"
                            onChange={(event) => setSearchText(event.target.value)}
                            placeholder="Search by name, login ID, or email"
                            type="search"
                            value={searchText}
                        />
                    </label>
                </div>
            </AdminDataPanel>

            {dialog?.mode === "view" && (
                <AdminModal onClose={() => setDialog(null)} title="Mechanic details">
                    <dl className="admin-detail-list">
                        <dt>Name</dt><dd>{dialog.mechanic.mechanicName || "—"}</dd>
                        <dt>Login ID</dt><dd>{dialog.mechanic.loginId || "—"}</dd>
                        <dt>Email</dt><dd>{dialog.mechanic.email || "—"}</dd>
                        <dt>Phone</dt><dd>{dialog.mechanic.phone || "—"}</dd>
                        <dt>Specialization</dt><dd>{dialog.mechanic.specialization || "—"}</dd>
                        <dt>Experience</dt><dd>{dialog.mechanic.experienceYears ?? "—"} years</dd>
                        <dt>Availability</dt><dd>{dialog.mechanic.availabilityStatus || "—"}</dd>
                        <dt>Joining date</dt><dd>{dialog.mechanic.joiningDate || "—"}</dd>
                    </dl>
                </AdminModal>
            )}

            {(dialog?.mode === "create" || dialog?.mode === "edit") && (
                <AdminModal
                    onClose={() => setDialog(null)}
                    title={dialog.mode === "create" ? "Create mechanic account" : "Edit mechanic"}
                >
                    <form className="admin-modal-form" onSubmit={handleSubmit}>
                        <div className="admin-form-field">
                            <label htmlFor="mechanic-name">Mechanic name</label>
                            <input className="form-control" defaultValue={dialog.mechanic?.mechanicName || ""} id="mechanic-name" name="mechanicName" required />
                        </div>
                        {dialog.mode === "create" && (
                            <>
                                <div className="admin-form-field">
                                    <label htmlFor="mechanic-login-id">Login ID</label>
                                    <input className="form-control" id="mechanic-login-id" name="loginId" required />
                                </div>
                                <div className="admin-form-field">
                                    <label htmlFor="mechanic-password">Temporary password</label>
                                    <input autoComplete="new-password" className="form-control" id="mechanic-password" name="temporaryPassword" required type="password" />
                                </div>
                                <div className="admin-form-field">
                                    <label htmlFor="mechanic-email">Email</label>
                                    <input className="form-control" defaultValue="" id="mechanic-email" name="email" required type="email" />
                                </div>
                            </>
                        )}
                        <div className="admin-form-grid">
                            <div className="admin-form-field">
                                <label htmlFor="mechanic-phone">Phone</label>
                                <input className="form-control" defaultValue={dialog.mechanic?.phone || ""} id="mechanic-phone" name="phone" required type="tel" />
                            </div>
                            <div className="admin-form-field">
                                <label htmlFor="mechanic-experience">Experience (years)</label>
                                <input className="form-control" defaultValue={dialog.mechanic?.experienceYears ?? ""} id="mechanic-experience" min="0" name="experienceYears" required type="number" />
                            </div>
                        </div>
                        <div className="admin-form-field">
                            <label htmlFor="mechanic-specialization">Specialization</label>
                            <input className="form-control" defaultValue={dialog.mechanic?.specialization || ""} id="mechanic-specialization" name="specialization" required />
                        </div>
                        {dialog.mode === "edit" && (
                            <>
                                <div className="admin-form-field">
                                    <label htmlFor="mechanic-availability">Availability status</label>
                                    <select className="form-select" defaultValue={dialog.mechanic?.availabilityStatus || "AVAILABLE"} id="mechanic-availability" name="availabilityStatus" required>
                                        <option value="AVAILABLE">Available</option>
                                        {dialog.mechanic?.availabilityStatus && dialog.mechanic.availabilityStatus !== "AVAILABLE" && (
                                            <option value={dialog.mechanic.availabilityStatus}>{dialog.mechanic.availabilityStatus}</option>
                                        )}
                                    </select>
                                </div>
                                <div className="admin-form-field">
                                    <label htmlFor="mechanic-joining-date">Joining date</label>
                                    <input className="form-control" defaultValue={dialog.mechanic?.joiningDate || ""} id="mechanic-joining-date" name="joiningDate" required type="date" />
                                </div>
                            </>
                        )}
                        {formError && <p className="admin-form-error" role="alert">{formError}</p>}
                        <div className="admin-modal-actions">
                            <button className="btn admin-secondary-button" onClick={() => setDialog(null)} type="button">Cancel</button>
                            <button className="btn admin-primary-button" type="submit">{dialog.mode === "create" ? "Create account" : "Save changes"}</button>
                        </div>
                    </form>
                </AdminModal>
            )}
        </DashboardLayout>
    );
}

export default ManageMechanics;
