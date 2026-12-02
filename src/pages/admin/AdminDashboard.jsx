import { useEffect, useState } from "react";
import DashboardLayout from "../../Components/common/DashboardLayout";
import { AdminDataPanel } from "../../Components/admin/AdminUI";
import { getAdminDashboard, getDashboardData } from "../../Services/adminService";

const appointmentStatuses = ["BOOKED", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

function formatAmount(amount) {
    if (amount == null || amount === "") {
        return "—";
    }
    const value = Number(amount);
    return Number.isFinite(value)
        ? value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : "—";
}

function getAppointmentDate(appointment) {
    const dateTime = `${appointment.appointmentDate || ""}T${appointment.appointmentTime || "00:00:00"}`;
    return new Date(dateTime);
}

function AdminDashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [error, setError] = useState("");
    const [incomeDashboard, setIncomeDashboard] = useState(null);
    const [incomeError, setIncomeError] = useState("");

    useEffect(() => {
        let isMounted = true;

        getDashboardData()
            .then(([customersResponse, mechanicsResponse, vehiclesResponse, appointmentsResponse]) => {
                const responses = [
                    customersResponse,
                    mechanicsResponse,
                    vehiclesResponse,
                    appointmentsResponse,
                ];
                if (responses.some((response) => !Array.isArray(response.data))) {
                    throw new Error("A dashboard list response was not a JSON array.");
                }

                if (isMounted) {
                    setDashboard({
                        customers: customersResponse.data,
                        mechanics: mechanicsResponse.data,
                        vehicles: vehiclesResponse.data,
                        appointments: appointmentsResponse.data,
                    });
                }
            })
            .catch((requestError) => {
                if (isMounted) {
                    setError(requestError?.message || "Unable to load the admin dashboard.");
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        let isMounted = true;

        getAdminDashboard()
            .then((response) => {
                if (!response.data || typeof response.data !== "object" || !Array.isArray(response.data.serviceIncomes)) {
                    throw new Error("The admin dashboard response did not include service income data.");
                }
                if (isMounted) {
                    setIncomeDashboard(response.data);
                }
            })
            .catch((requestError) => {
                if (isMounted) {
                    setIncomeError(requestError?.message || "Unable to load income data.");
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const appointments = dashboard?.appointments || [];
    const statusCounts = appointmentStatuses.reduce((counts, status) => {
        counts[status] = appointments.filter((appointment) => appointment.status === status).length;
        return counts;
    }, {});
    const pendingAppointments = appointments.filter(
        (appointment) => appointment.status === "BOOKED",
    ).length;
    const recentAppointments = [...appointments]
        .sort((left, right) => getAppointmentDate(right) - getAppointmentDate(left))
        .slice(0, 5);
    const metrics = [
        { label: "Total customers", value: dashboard?.customers.length },
        { label: "Total mechanics", value: dashboard?.mechanics.length },
        { label: "Total vehicles", value: dashboard?.vehicles.length },
        { label: "Total appointments", value: incomeDashboard?.totalAppointments ?? dashboard?.appointments.length },
        { label: "Pending appointments", value: dashboard ? pendingAppointments : undefined },
        { label: "Completed appointments", value: incomeDashboard?.completedAppointments ?? (dashboard ? statusCounts.COMPLETED : undefined) },
        { label: "Total service income", value: formatAmount(incomeDashboard?.totalIncome), hint: incomeError ? "Unavailable" : incomeDashboard ? "All appointment services" : "Loading" },
        { label: "Received income", value: formatAmount(incomeDashboard?.receivedIncome), hint: incomeError ? "Unavailable" : incomeDashboard ? "Invoice payments received" : "Loading" },
        { label: "Outstanding income", value: formatAmount(incomeDashboard?.outstandingIncome), hint: incomeError ? "Unavailable" : incomeDashboard ? "Remaining service income" : "Loading" },
    ];

    return (
        <DashboardLayout pageTitle="Admin dashboard">
            <div className="admin-page-heading admin-dashboard-heading">
                <div>
                    <div className="admin-eyebrow">OVERVIEW</div>
                    <h2>Service center overview</h2>
                    <p>Monitor operations and manage your service center from one place.</p>
                </div>
                <span className="admin-date-label">{new Date().toLocaleDateString(undefined, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                })}</span>
            </div>

            {error && <div className="admin-form-error mb-3" role="alert">{error}</div>}
            {incomeError && <div className="admin-form-error mb-3" role="alert">Income could not be loaded: {incomeError}</div>}

            <section aria-label="Dashboard metrics" className="admin-metric-grid">
                {metrics.map((metric, index) => (
                    <article className="admin-metric-card" key={metric.label}>
                        <div className={`admin-metric-icon admin-metric-icon-${index % 4}`} aria-hidden="true">
                            {["C", "M", "V", "A", "P", "✓", "$", "$", "$"][index]}
                        </div>
                        <span className="admin-metric-label">{metric.label}</span>
                        <strong className="admin-metric-value">{metric.value ?? "—"}</strong>
                        <span className="admin-metric-hint">
                            {metric.hint || (dashboard ? "Live backend data" : error ? "Unavailable" : "Loading")}
                        </span>
                    </article>
                ))}
            </section>

            <section className="admin-dashboard-grid">
                <AdminDataPanel
                    columns={["Appointment", "Customer", "Vehicle", "Date", "Status"]}
                    countLabel={dashboard ? `${recentAppointments.length} recent` : error ? "Unavailable" : "Loading"}
                    emptyDescription="New appointment requests will be listed here."
                    emptyTitle="No appointments found"
                    error={dashboard ? "" : error}
                    isLoading={!dashboard && !error}
                    renderRow={(appointment) => (
                        <tr key={appointment.appointmentId}>
                            <td>#{appointment.appointmentId}</td>
                            <td>{appointment.customerName || "—"}</td>
                            <td>{appointment.registrationNumber || "—"}</td>
                            <td>{appointment.appointmentDate} {appointment.appointmentTime?.slice(0, 5)}</td>
                            <td><span className={`admin-status-badge status-${appointment.status?.toLowerCase()}`}>{appointment.status}</span></td>
                        </tr>
                    )}
                    rows={recentAppointments}
                    title="Recent appointments"
                />
                <section className="admin-panel admin-status-panel">
                    <div className="admin-panel-heading">
                        <h3>Appointment status</h3>
                        <span className="admin-count-label">{dashboard ? `${appointments.length} total` : "Live overview"}</span>
                    </div>
                    {dashboard ? (
                        <div className="admin-status-chart">
                            {appointmentStatuses.map((status) => {
                                const count = statusCounts[status];
                                const width = appointments.length ? `${(count / appointments.length) * 100}%` : "0%";
                                return (
                                    <div className="admin-status-row" key={status}>
                                        <div className="admin-status-label">
                                            <span>{status.replace("_", " ")}</span>
                                            <strong>{count}</strong>
                                        </div>
                                        <div aria-label={`${status} ${count} appointments`} className="admin-status-track">
                                            <span className={`admin-status-bar status-${status.toLowerCase()}`} style={{ width }} />
                                        </div>
                                    </div>
                                );
                            })}
                            {!appointments.length && <p className="admin-chart-empty-note">No appointment records found.</p>}
                        </div>
                    ) : (
                        <div className="admin-chart-empty">
                            <div className="admin-chart-ring" aria-hidden="true"><span>—</span></div>
                            <strong>{error ? "Status data unavailable" : "Loading status data"}</strong>
                            <p>{error ? "Check the API connection and try again." : "Counts are calculated from appointments."}</p>
                        </div>
                    )}
                </section>
            </section>
            <AdminDataPanel
                columns={["Service", "Quantity", "Income"]}
                emptyDescription="Service income will appear here when appointments are recorded."
                emptyTitle="No service income found"
                error={incomeError}
                isLoading={!incomeDashboard && !incomeError}
                renderRow={(service, index) => (
                    <tr key={service.serviceId ?? service.serviceName ?? index}>
                        <td>{service.serviceName || service.name || "—"}</td>
                        <td>{service.quantity ?? service.count ?? "—"}</td>
                        <td>{formatAmount(service.income ?? service.totalIncome)}</td>
                    </tr>
                )}
                rows={incomeDashboard?.serviceIncomes || []}
                title="Income by service"
            />
        </DashboardLayout>
    );
}

export default AdminDashboard;
