import { useState } from "react";
import DashboardLayout from "../../Components/common/DashboardLayout";
import {
    CustomerDataPanel,
    CustomerNotice,
    CustomerPageHeader,
} from "../../Components/customer/CustomerUI";

function MyReviews() {
    const [submitError, setSubmitError] = useState("");

    function handleSubmit(event) {
        event.preventDefault();
        setSubmitError("Your review cannot be submitted until the backend review endpoint mapping is confirmed.");
    }

    return (
        <DashboardLayout pageTitle="My reviews">
            <CustomerPageHeader
                description="Share feedback about a completed service and revisit your previous reviews."
                title="My reviews"
            />
            <CustomerNotice>
                Review submission and history are not connected to the backend yet.
            </CustomerNotice>

            <section className="customer-panel customer-review-panel">
                <div className="customer-panel-heading">
                    <h3>Write a review</h3>
                    <span>Share your experience</span>
                </div>
                <form className="customer-review-form" onSubmit={handleSubmit}>
                    <div className="customer-form-field customer-rating-field">
                        <label htmlFor="review-rating">Rating</label>
                        <select className="form-select" defaultValue="" id="review-rating" required>
                            <option disabled value="">Select a rating</option>
                            <option value="5">5 — Excellent</option>
                            <option value="4">4 — Good</option>
                            <option value="3">3 — Okay</option>
                            <option value="2">2 — Could be better</option>
                            <option value="1">1 — Poor</option>
                        </select>
                    </div>
                    <div className="customer-form-field">
                        <label htmlFor="review-comments">Comments</label>
                        <textarea className="form-control" id="review-comments" placeholder="Tell us about your service experience" required rows="3" />
                    </div>
                    {submitError && <p className="customer-form-error" role="alert">{submitError}</p>}
                    <button className="btn customer-primary-button" type="submit">Submit review</button>
                </form>
            </section>

            <div className="customer-reviews-heading">
                <h3>Previous reviews</h3>
            </div>
            <CustomerDataPanel
                columns={["Rating", "Comments", "Appointment", "Submitted"]}
                description="Your previous ratings and comments will appear here when connected."
                emptyTitle="No review data loaded"
                title="Review history"
            />
        </DashboardLayout>
    );
}

export default MyReviews;
