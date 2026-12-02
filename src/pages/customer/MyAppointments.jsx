import DashboardLayout from "../../Components/common/DashboardLayout";
import {
    CustomerDataPanel,
    CustomerNotice,
    CustomerPageHeader,
} from "../../Components/customer/CustomerUI";

function MyAppointments() {
    return (
        <DashboardLayout pageTitle="My appointments">
            <CustomerPageHeader
                description="Track appointment progress, selected services, and your assigned mechanic."
                title="My appointments"
            />
            <CustomerNotice>
                Appointment details and cancellation options depend on the backend appointment API and its cancellation rules.
            </CustomerNotice>
            <div className="customer-toolbar">
                <label className="customer-search">
                    <span aria-hidden="true">⌕</span>
                    <input aria-label="Search appointments" placeholder="Search appointments" type="search" />
                </label>
                <select aria-label="Filter appointments by status" className="form-select customer-filter">
                    <option value="">All statuses</option>
                    <option value="BOOKED">Booked</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="REJECTED">Rejected</option>
                </select>
            </div>
            <CustomerDataPanel
                columns={["Appointment", "Vehicle", "Services", "Date & time", "Mechanic", "Status", "Actions"]}
                description="Appointment tracking, assigned mechanic, and cancellation controls will appear when supported by the backend."
                emptyTitle="No appointment data loaded"
                title="Appointment history"
            />
        </DashboardLayout>
    );
}

export default MyAppointments;
