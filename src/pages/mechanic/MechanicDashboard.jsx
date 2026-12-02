import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../Components/common/DashboardLayout";
import { AdminDataPanel } from "../../Components/admin/AdminUI";
import useApiList from "../../Components/admin/useApiList";
import { getMyAppointments } from "../../Services/mechanicService";
import { getServices } from "../../Services/serviceService";
import { getAppointmentServiceNames } from "../../utils/appointmentServices";
import "../../styles/mechanic.css";

function getAppointmentDate(appointment) {
    return new Date(`${appointment.appointmentDate}T${appointment.appointmentTime || "00:00:00"}`);
}

function MechanicDashboard() {
    const services = useApiList(getServices);
    const [appointments, setAppointments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const servicesById = useMemo(
        () => new Map(services.items.map((service) => [String(service.serviceId), service])),
        [services.items],
    );

    useEffect(() => {
        let isMounted = true;
        getMyAppointments()
            .then((response) => {
                if (!Array.isArray(response.data)) {
                    throw new Error("The mechanic appointment response was not a JSON array.");
                }
                if (isMounted) {
                    setAppointments(response.data);
                }
            })
            .catch((requestError) => {
                if (isMounted) {
                    setError(requestError?.message || "Unable to load your appointments.");
                }
            })
            .finally(() => {
                if (isMounted) {
                    setIsLoading(false);
                }
            });
        return () => {
            isMounted = false;
        };
    }, []);

    const now = new Date();
    const upcomingAppointments = appointments
        .filter((appointment) => getAppointmentDate(appointment) >= now)
        .sort((left, right) => getAppointmentDate(left) - getAppointmentDate(right))
        .slice(0, 5);
    const metrics = [
        { label: "Assigned appointments", value: appointments.length },
        { label: "Pending jobs", value: appointments.filter((item) => item.status === "BOOKED" || item.status === "CONFIRMED").length },
        { label: "In-progress jobs", value: appointments.filter((item) => item.status === "IN_PROGRESS").length },
        { label: "Completed jobs", value: appointments.filter((item) => item.status === "COMPLETED").length },
    ];

    return (
        <DashboardLayout pageTitle="Mechanic dashboard">
            <div className="mechanic-heading">
                <div>
                    <span className="mechanic-eyebrow">MY WORKSPACE</span>
                    <h2>Today&apos;s service overview</h2>
                    <p>Review assigned work and keep each service appointment up to date.</p>
                </div>
            </div>

            {error && <p className="mechanic-error" role="alert">{error}</p>}
            {services.error && <p className="mechanic-error" role="alert">Service names could not be loaded: {services.error}</p>}

            <section aria-label="Job metrics" className="mechanic-metric-grid">
                {metrics.map((metric, index) => (
                    <article className="mechanic-metric-card" key={metric.label}>
                        <span className={`mechanic-metric-indicator mechanic-metric-indicator-${index}`} />
                        <span className="mechanic-metric-label">{metric.label}</span>
                        <strong className="mechanic-metric-value">{isLoading ? "—" : metric.value}</strong>
                        <span className="mechanic-metric-hint">{isLoading ? "Loading" : error ? "Unavailable" : "From assigned appointments"}</span>
                    </article>
                ))}
            </section>

            <AdminDataPanel
                columns={["Appointment", "Customer", "Vehicle", "Services", "Date & time", "Status"]}
                countLabel={isLoading ? "Loading" : error ? "Unavailable" : `${upcomingAppointments.length} upcoming`}
                emptyDescription="Upcoming assigned services will appear here."
                emptyTitle="No upcoming appointments"
                error={error}
                isLoading={isLoading}
                renderRow={(appointment) => (
                    <tr key={appointment.appointmentId}>
                        <td>#{appointment.appointmentId}</td>
                        <td>{appointment.customerName || "—"}</td>
                        <td>{appointment.registrationNumber || "—"}</td>
                        <td>{getAppointmentServiceNames(appointment, servicesById)}</td>
                        <td>{appointment.appointmentDate} {appointment.appointmentTime?.slice(0, 5)}</td>
                        <td><span className={`admin-status-badge status-${appointment.status?.toLowerCase()}`}>{appointment.status}</span></td>
                    </tr>
                )}
                rows={upcomingAppointments}
                title="Upcoming appointments"
            />
        </DashboardLayout>
    );
}

export default MechanicDashboard;
