import DashboardLayout from "../../Components/common/DashboardLayout";
import { CustomerDataPanel, CustomerNotice } from "../../Components/customer/CustomerUI";

const metrics = [
    { label: "Total vehicles", hint: "Vehicles in your garage" },
    { label: "Total appointments", hint: "All service appointments" },
    { label: "Pending appointments", hint: "Awaiting service" },
    { label: "Completed appointments", hint: "Completed services" },
];

function CustomerDashboard() {
    return (
        <DashboardLayout pageTitle="Customer dashboard">
            <div className="customer-page-heading">
                <div>
                    <span className="customer-eyebrow">YOUR AUTOCARE ACCOUNT</span>
                    <h2>Your vehicle care, at a glance</h2>
                    <p>Manage your vehicles, book service, and keep track of every appointment.</p>
                </div>
            </div>

            <CustomerNotice>
                Dashboard totals and recent appointments will load when the customer API mappings are confirmed.
            </CustomerNotice>

            <section aria-label="Customer dashboard metrics" className="customer-metric-grid">
                {metrics.map((metric, index) => (
                    <article className="customer-metric-card" key={metric.label}>
                        <span className={`customer-metric-mark customer-metric-mark-${index}`} aria-hidden="true" />
                        <span className="customer-metric-label">{metric.label}</span>
                        <strong className="customer-metric-value">—</strong>
                        <span className="customer-metric-hint">{metric.hint} · API pending</span>
                    </article>
                ))}
            </section>

            <CustomerDataPanel
                columns={["Appointment", "Vehicle", "Selected services", "Date", "Status"]}
                description="Recent appointment details will display here when connected to your account."
                emptyTitle="No recent appointment data loaded"
                title="Recent appointments"
            />
        </DashboardLayout>
    );
}

export default CustomerDashboard;
