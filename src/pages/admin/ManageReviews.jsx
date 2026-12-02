import DashboardLayout from "../../Components/common/DashboardLayout";
import { AdminDataPanel, AdminPageHeader } from "../../Components/admin/AdminUI";

function ManageReviews() {
    return (
        <DashboardLayout pageTitle="Reviews">
            <AdminPageHeader
                description="Review customer ratings and feedback about completed services."
                title="Manage reviews"
            />
            <div className="admin-api-notice" role="status">
                <span aria-hidden="true">i</span>
                <p>The current backend explicitly does not implement a reviews endpoint. Review data is not requested.</p>
            </div>
            <AdminDataPanel
                columns={["Customer", "Rating", "Comments", "Appointment", "Submitted"]}
                emptyDescription="Reviews will appear here after the backend review API is implemented."
                emptyTitle="Review API unavailable"
                error="Reviews are not implemented in the current backend."
                title="Customer reviews"
            />
        </DashboardLayout>
    );
}

export default ManageReviews;
