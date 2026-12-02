import { useMemo, useState } from "react";
import DashboardLayout from "../../Components/common/DashboardLayout";
import useApiList from "../../Components/admin/useApiList";
import { AdminDataPanel, AdminModal, AdminPageHeader } from "../../Components/admin/AdminUI";
import { getMechanics } from "../../Services/mechanicService";
import { getCustomers } from "../../Services/customerService";
import { getVehicles } from "../../Services/vehicleService";
import { getServices } from "../../Services/serviceService";
import { getAppointmentServiceNames } from "../../utils/appointmentServices";
import {
    assignMechanic,
    createAppointment,
    deleteAppointment,
    getAppointments,
    updateAppointmentStatus,
} from "../../Services/appointmentService";

const nextStatuses = {
    BOOKED: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
    IN_PROGRESS: ["COMPLETED", "CANCELLED"],
    COMPLETED: [],
    CANCELLED: [],
};

function ManageAppointments() {
    const appointments = useApiList(getAppointments);
    const mechanics = useApiList(getMechanics);
    const customers = useApiList(getCustomers);
    const vehicles = useApiList(getVehicles);
    const services = useApiList(getServices);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [createError, setCreateError] = useState("");
    const [isCreating, setIsCreating] = useState(false);
    const [selectedCustomerId, setSelectedCustomerId] = useState("");
    const [dateFilter, setDateFilter] = useState("");
    const [mechanicFilter, setMechanicFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [actionError, setActionError] = useState("");
    const [isUpdating, setIsUpdating] = useState(false);
    const servicesById = useMemo(
        () => new Map(services.items.map((service) => [String(service.serviceId), service])),
        [services.items],
    );

    const filteredAppointments = useMemo(() => appointments.items.filter((appointment) => (
        (!dateFilter || appointment.appointmentDate === dateFilter)
        && (!mechanicFilter || String(appointment.mechanicId || "") === mechanicFilter)
        && (!statusFilter || appointment.status === statusFilter)
    )), [appointments.items, dateFilter, mechanicFilter, statusFilter]);

    const customerVehicles = useMemo(() => (
        selectedCustomerId
            ? vehicles.items.filter((vehicle) => String(vehicle.customerId) === selectedCustomerId)
            : []
    ), [selectedCustomerId, vehicles.items]);

    function openCreateModal() {
        setCreateError("");
        setSelectedCustomerId("");
        setIsCreateModalOpen(true);
    }

    async function handleCreate(event) {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.currentTarget).entries());
        const formData = new FormData(event.currentTarget);
        const payload = {
            customerId: Number(values.customerId),
            vehicleId: Number(values.vehicleId),
            appointmentDate: values.appointmentDate,
            appointmentTime: values.appointmentTime,
            problemDescription: values.problemDescription.trim(),
            serviceIds: formData.getAll("serviceIds").map(Number).filter(Boolean),
        };
        if (values.mechanicId) {
            payload.mechanicId = Number(values.mechanicId);
        }

        setCreateError("");
        setIsCreating(true);
        try {
            await createAppointment(payload);
            setIsCreateModalOpen(false);
            await appointments.refresh();
        } catch (requestError) {
            setCreateError(requestError?.message || "Unable to create appointment.");
        } finally {
            setIsCreating(false);
        }
    }

    async function handleAssign(event) {
        event.preventDefault();
        const mechanicId = Number(new FormData(event.currentTarget).get("mechanicId"));
        if (!mechanicId || !selectedAppointment) {
            setActionError("Select an available mechanic.");
            return;
        }
        setActionError("");
        setIsUpdating(true);
        try {
            await assignMechanic(selectedAppointment.appointmentId, mechanicId);
            setSelectedAppointment(null);
            await appointments.refresh();
        } catch (requestError) {
            setActionError(requestError?.message || "Unable to assign this mechanic.");
        } finally {
            setIsUpdating(false);
        }
    }

    async function handleStatusChange(status) {
        if (!selectedAppointment) {
            return;
        }
        setActionError("");
        setIsUpdating(true);
        try {
            await updateAppointmentStatus(selectedAppointment.appointmentId, status);
            setSelectedAppointment(null);
            await appointments.refresh();
        } catch (requestError) {
            setActionError(requestError?.message || "Unable to update appointment status.");
        } finally {
            setIsUpdating(false);
        }
    }

    async function handleDeleteAppointment() {
        if (!selectedAppointment) {
            return;
        }
        const appointmentId = selectedAppointment.appointmentId;
        if (!window.confirm(`Permanently delete appointment #${appointmentId}? This cannot be undone.`)) {
            return;
        }

        setActionError("");
        setIsUpdating(true);
        try {
            await deleteAppointment(appointmentId);
            setSelectedAppointment(null);
            await appointments.refresh();
        } catch (requestError) {
            setActionError(requestError?.message || "Unable to delete this appointment.");
        } finally {
            setIsUpdating(false);
        }
    }

    return (
        <DashboardLayout pageTitle="Appointments">
            <AdminPageHeader
                actionLabel="Create appointment"
                description="Review appointment requests, assign mechanics, and move jobs through supported statuses."
                onAction={openCreateModal}
                title="Manage appointments"
            />
            {actionError && <p className="admin-form-error mb-3" role="alert">{actionError}</p>}
            <AdminDataPanel
                columns={["Appointment", "Customer", "Vehicle", "Services", "Date & time", "Mechanic", "Status", "Actions"]}
                emptyDescription="Appointment requests will appear here when available."
                emptyTitle="No appointment records found"
                error={appointments.error}
                isLoading={appointments.isLoading}
                renderRow={(appointment) => (
                    <tr key={appointment.appointmentId}>
                        <td>#{appointment.appointmentId}</td>
                        <td>{appointment.customerName || "—"}</td>
                        <td>{appointment.registrationNumber || "—"}</td>
                        <td>{getAppointmentServiceNames(appointment, servicesById)}</td>
                        <td>{appointment.appointmentDate} {appointment.appointmentTime?.slice(0, 5)}</td>
                        <td>{appointment.mechanicName || "Unassigned"}</td>
                        <td><span className={`admin-status-badge status-${appointment.status?.toLowerCase()}`}>{appointment.status}</span></td>
                        <td>
                            <button
                                className="admin-text-button"
                                onClick={() => {
                                    setActionError("");
                                    setSelectedAppointment(appointment);
                                }}
                                type="button"
                            >
                                View & manage
                            </button>
                        </td>
                    </tr>
                )}
                rows={filteredAppointments}
                title="All appointments"
            >
                <div className="admin-table-toolbar admin-appointment-filters">
                    <label className="admin-filter-label">
                        Date
                        <input
                            aria-label="Filter by date"
                            className="form-control admin-filter"
                            onChange={(event) => setDateFilter(event.target.value)}
                            type="date"
                            value={dateFilter}
                        />
                    </label>
                    <label className="admin-filter-label">
                        Mechanic
                        <select
                            aria-label="Filter by mechanic"
                            className="form-select admin-filter"
                            onChange={(event) => setMechanicFilter(event.target.value)}
                            value={mechanicFilter}
                        >
                            <option value="">All mechanics</option>
                            {mechanics.items.map((mechanic) => (
                                <option key={mechanic.mechanicId} value={mechanic.mechanicId}>{mechanic.mechanicName}</option>
                            ))}
                        </select>
                    </label>
                    <label className="admin-filter-label">
                        Status
                        <select
                            aria-label="Filter by status"
                            className="form-select admin-filter"
                            onChange={(event) => setStatusFilter(event.target.value)}
                            value={statusFilter}
                        >
                            <option value="">All statuses</option>
                            {Object.keys(nextStatuses).map((status) => <option key={status} value={status}>{status.replace("_", " ")}</option>)}
                        </select>
                    </label>
                </div>
            </AdminDataPanel>

            {isCreateModalOpen && (
                <AdminModal onClose={() => setIsCreateModalOpen(false)} title="Create appointment">
                    <form className="admin-modal-form" onSubmit={handleCreate}>
                        <div className="admin-form-grid">
                            <div className="admin-form-field">
                                <label htmlFor="create-appointment-customer">Customer</label>
                                <select
                                    className="form-select"
                                    id="create-appointment-customer"
                                    name="customerId"
                                    onChange={(event) => setSelectedCustomerId(event.target.value)}
                                    required
                                    value={selectedCustomerId}
                                >
                                    <option disabled value="">Select a customer</option>
                                    {customers.items.map((customer) => (
                                        <option key={customer.customerId} value={customer.customerId}>
                                            {customer.customerName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="admin-form-field">
                                <label htmlFor="create-appointment-vehicle">Vehicle</label>
                                <select className="form-select" disabled={!selectedCustomerId} id="create-appointment-vehicle" name="vehicleId" required>
                                    <option disabled value="">Select a vehicle</option>
                                    {customerVehicles.map((vehicle) => (
                                        <option key={vehicle.vehicleId} value={vehicle.vehicleId}>
                                            {vehicle.registrationNumber} · {vehicle.brand} {vehicle.model}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="admin-form-grid">
                            <div className="admin-form-field">
                                <label htmlFor="create-appointment-date">Appointment date</label>
                                <input
                                    className="form-control"
                                    id="create-appointment-date"
                                    min={new Date().toISOString().slice(0, 10)}
                                    name="appointmentDate"
                                    required
                                    type="date"
                                />
                            </div>
                            <div className="admin-form-field">
                                <label htmlFor="create-appointment-time">Appointment time</label>
                                <input className="form-control" id="create-appointment-time" name="appointmentTime" required type="time" />
                            </div>
                        </div>
                        <div className="admin-form-field">
                            <label htmlFor="create-appointment-mechanic">Mechanic (optional)</label>
                            <select className="form-select" defaultValue="" id="create-appointment-mechanic" name="mechanicId">
                                <option value="">Unassigned</option>
                                {mechanics.items.map((mechanic) => (
                                    <option key={mechanic.mechanicId} value={mechanic.mechanicId}>
                                        {mechanic.mechanicName}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="admin-form-field">
                            <label htmlFor="create-appointment-services">Services</label>
                            <select className="form-select" id="create-appointment-services" multiple name="serviceIds" required size="4">
                                {services.items.filter((service) => service.isActive !== false).map((service) => (
                                    <option key={service.serviceId} value={service.serviceId}>
                                        {service.serviceName} · {service.price}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="admin-form-field">
                            <label htmlFor="create-appointment-problem">Problem description</label>
                            <textarea
                                className="form-control"
                                id="create-appointment-problem"
                                name="problemDescription"
                                placeholder="Describe the issue or service needed"
                                required
                                rows="3"
                            />
                        </div>
                        {(customers.error || vehicles.error || services.error || mechanics.error) && (
                            <p className="admin-form-error" role="alert">
                                One or more appointment form lists could not be loaded.
                            </p>
                        )}
                        {createError && <p className="admin-form-error" role="alert">{createError}</p>}
                        <div className="admin-modal-actions">
                            <button className="btn admin-secondary-button" onClick={() => setIsCreateModalOpen(false)} type="button">Cancel</button>
                            <button
                                className="btn admin-primary-button"
                                disabled={isCreating || customers.isLoading || vehicles.isLoading || services.isLoading}
                                type="submit"
                            >
                                {isCreating ? "Creating..." : "Create appointment"}
                            </button>
                        </div>
                    </form>
                </AdminModal>
            )}

            {selectedAppointment && (
                <AdminModal onClose={() => setSelectedAppointment(null)} title={`Appointment #${selectedAppointment.appointmentId}`}>
                    <dl className="admin-detail-list">
                        <dt>Customer</dt><dd>{selectedAppointment.customerName || "—"}</dd>
                        <dt>Vehicle</dt><dd>{selectedAppointment.registrationNumber || "—"}</dd>
                        <dt>Services</dt><dd>{getAppointmentServiceNames(selectedAppointment, servicesById)}</dd>
                        <dt>Date & time</dt><dd>{selectedAppointment.appointmentDate} {selectedAppointment.appointmentTime}</dd>
                        <dt>Problem</dt><dd>{selectedAppointment.problemDescription || "—"}</dd>
                        <dt>Repair notes</dt><dd>{selectedAppointment.repairNotes || "—"}</dd>
                        <dt>Status</dt><dd>{selectedAppointment.status}</dd>
                    </dl>
                    {mechanics.error && <p className="admin-form-error mx-3" role="alert">{mechanics.error}</p>}
                    <form className="admin-modal-form" onSubmit={handleAssign}>
                        <div className="admin-form-field">
                            <label htmlFor="appointment-mechanic">Assign mechanic</label>
                            <select className="form-select" defaultValue={selectedAppointment.mechanicId || ""} id="appointment-mechanic" name="mechanicId" required>
                                <option disabled value="">Select a mechanic</option>
                                {mechanics.items.map((mechanic) => (
                                    <option key={mechanic.mechanicId} value={mechanic.mechanicId}>{mechanic.mechanicName}</option>
                                ))}
                            </select>
                        </div>
                        {actionError && <p className="admin-form-error" role="alert">{actionError}</p>}
                        <button className="btn admin-primary-button" disabled={isUpdating || mechanics.isLoading} type="submit">
                            {isUpdating ? "Assigning..." : "Assign mechanic"}
                        </button>
                    </form>
                    <div className="admin-status-actions">
                        <span>Allowed next status</span>
                        {(nextStatuses[selectedAppointment.status] || []).map((status) => (
                            <button
                                className={`btn ${status === "CANCELLED" ? "admin-status-cancel" : "admin-status-next"}`}
                                disabled={isUpdating}
                                key={status}
                                onClick={() => handleStatusChange(status)}
                                type="button"
                            >
                                {status.replace("_", " ")}
                            </button>
                        ))}
                        {!(nextStatuses[selectedAppointment.status] || []).length && <span className="admin-count-label">This appointment is in a final state.</span>}
                        <button
                            className="btn admin-status-cancel"
                            disabled={isUpdating}
                            onClick={handleDeleteAppointment}
                            type="button"
                        >
                            {isUpdating ? "Deleting..." : "Delete appointment"}
                        </button>
                    </div>
                </AdminModal>
            )}
        </DashboardLayout>
    );
}

export default ManageAppointments;
