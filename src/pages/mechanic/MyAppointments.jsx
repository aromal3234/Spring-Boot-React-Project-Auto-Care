import { useMemo, useState } from "react";
import DashboardLayout from "../../Components/common/DashboardLayout";
import useApiList from "../../Components/admin/useApiList";
import { AdminDataPanel, AdminModal, AdminPageHeader } from "../../Components/admin/AdminUI";
import {
    getMyMechanicAppointments,
    updateRepairNotes,
} from "../../Services/appointmentService";
import { updateMyAppointmentStatus } from "../../Services/mechanicService";
import { getServices } from "../../Services/serviceService";
import { getAppointmentServiceNames } from "../../utils/appointmentServices";
import "../../styles/mechanic.css";

const mechanicTransitions = {
    CONFIRMED: "IN_PROGRESS",
    IN_PROGRESS: "COMPLETED",
};

function MyAppointments() {
    const appointments = useApiList(getMyMechanicAppointments);
    const services = useApiList(getServices);
    const [dateFilter, setDateFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [actionError, setActionError] = useState("");
    const [isUpdating, setIsUpdating] = useState(false);
    const servicesById = useMemo(
        () => new Map(services.items.map((service) => [String(service.serviceId), service])),
        [services.items],
    );

    const filteredAppointments = useMemo(() => appointments.items.filter((appointment) => (
        (!dateFilter || appointment.appointmentDate === dateFilter)
        && (!statusFilter || appointment.status === statusFilter)
    )), [appointments.items, dateFilter, statusFilter]);

    async function handleStatusChange(status) {
        if (!selectedAppointment) {
            return;
        }
        setActionError("");
        setIsUpdating(true);
        try {
            await updateMyAppointmentStatus(selectedAppointment.appointmentId, status);
            setSelectedAppointment(null);
            await appointments.refresh();
        } catch (requestError) {
            setActionError(requestError?.message || "Unable to update job status.");
        } finally {
            setIsUpdating(false);
        }
    }

    async function handleNotesSubmit(event) {
        event.preventDefault();
        setActionError("");
        const repairNotes = String(new FormData(event.currentTarget).get("repairNotes") || "").trim();
        setIsUpdating(true);
        try {
            await updateRepairNotes(selectedAppointment.appointmentId, repairNotes);
            setSelectedAppointment((appointment) => ({ ...appointment, repairNotes }));
            await appointments.refresh();
        } catch (requestError) {
            setActionError(requestError?.message || "Unable to save repair notes.");
        } finally {
            setIsUpdating(false);
        }
    }

    return (
        <DashboardLayout pageTitle="My appointments">
            <AdminPageHeader
                description="View assigned customers, vehicles, and requested services; update job statuses and save repair notes."
                title="My appointments"
            />
            {services.error && <p className="mechanic-error" role="alert">Service names could not be loaded: {services.error}</p>}
            <AdminDataPanel
                columns={["Appointment", "Customer", "Vehicle", "Services", "Date & time", "Status", "Actions"]}
                emptyDescription="Assigned appointments will appear here when available."
                emptyTitle="No assigned appointments found"
                error={appointments.error}
                isLoading={appointments.isLoading}
                renderRow={(appointment) => (
                    <tr key={appointment.appointmentId}>
                        <td>#{appointment.appointmentId}</td>
                        <td>{appointment.customerName || "—"}</td>
                        <td>{appointment.registrationNumber || "—"}</td>
                        <td>{getAppointmentServiceNames(appointment, servicesById)}</td>
                        <td>{appointment.appointmentDate} {appointment.appointmentTime?.slice(0, 5)}</td>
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
                                View & update
                            </button>
                        </td>
                    </tr>
                )}
                rows={filteredAppointments}
                title="Assigned appointments"
            >
                <div className="admin-table-toolbar admin-appointment-filters">
                    <label className="admin-filter-label">
                        Date
                        <input aria-label="Filter appointments by date" className="form-control admin-filter" onChange={(event) => setDateFilter(event.target.value)} type="date" value={dateFilter} />
                    </label>
                    <label className="admin-filter-label">
                        Status
                        <select aria-label="Filter appointments by status" className="form-select admin-filter" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
                            <option value="">All statuses</option>
                            {["BOOKED", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((status) => (
                                <option key={status} value={status}>{status.replace("_", " ")}</option>
                            ))}
                        </select>
                    </label>
                </div>
            </AdminDataPanel>

            {selectedAppointment && (
                <AdminModal onClose={() => setSelectedAppointment(null)} title={`Appointment #${selectedAppointment.appointmentId}`}>
                    {actionError && <p className="admin-form-error mx-3 mt-3" role="alert">{actionError}</p>}
                    <dl className="admin-detail-list">
                        <dt>Customer</dt><dd>{selectedAppointment.customerName || "—"}</dd>
                        <dt>Vehicle</dt><dd>{selectedAppointment.registrationNumber || "—"}</dd>
                        <dt>Services</dt><dd>{getAppointmentServiceNames(selectedAppointment, servicesById)}</dd>
                        <dt>Date & time</dt><dd>{selectedAppointment.appointmentDate} {selectedAppointment.appointmentTime}</dd>
                        <dt>Problem</dt><dd>{selectedAppointment.problemDescription || "—"}</dd>
                        <dt>Status</dt><dd>{selectedAppointment.status}</dd>
                    </dl>
                    <div className="admin-status-actions">
                        {mechanicTransitions[selectedAppointment.status] && (
                            <button
                                className="btn admin-status-next"
                                disabled={isUpdating}
                                onClick={() => handleStatusChange(mechanicTransitions[selectedAppointment.status])}
                                type="button"
                            >
                                {isUpdating ? "Updating..." : selectedAppointment.status === "CONFIRMED" ? "Start service" : "Mark completed"}
                            </button>
                        )}
                        {!mechanicTransitions[selectedAppointment.status] && (
                            <span className="admin-count-label">
                                {selectedAppointment.status === "BOOKED"
                                    ? "This job must be confirmed before service can start."
                                    : "No further mechanic status update is available."}
                            </span>
                        )}
                    </div>
                    <form className="admin-modal-form" onSubmit={handleNotesSubmit}>
                        <div className="admin-form-field">
                            <label htmlFor="repair-notes">Repair notes</label>
                            <textarea className="form-control" defaultValue={selectedAppointment.repairNotes || ""} id="repair-notes" name="repairNotes" rows="3" />
                        </div>
                        <div className="admin-modal-actions">
                            <button className="btn admin-secondary-button" onClick={() => setSelectedAppointment(null)} type="button">Close</button>
                            <button className="btn admin-primary-button" disabled={isUpdating} type="submit">{isUpdating ? "Saving..." : "Save notes"}</button>
                        </div>
                    </form>
                </AdminModal>
            )}
        </DashboardLayout>
    );
}

export default MyAppointments;
