import DashboardLayout from "../../Components/common/DashboardLayout";
import { CustomerDataPanel, CustomerNotice, CustomerPageHeader } from "../../Components/customer/CustomerUI";

function MyPayments() {
    return (
        <DashboardLayout pageTitle="My payments">
            <CustomerPageHeader
                description="Review payment status, method, and transaction details for your service appointments."
                title="My payments"
            />
            <CustomerNotice>
                Payment history will load from the customer payment API when its endpoint mapping is available.
            </CustomerNotice>
            <CustomerDataPanel
                columns={["Transaction", "Appointment", "Amount", "Payment method", "Status", "Date"]}
                description="Payment records and transaction details will appear here when connected."
                emptyTitle="No payment data loaded"
                title="Payment history"
            />
        </DashboardLayout>
    );
}

export default MyPayments;
