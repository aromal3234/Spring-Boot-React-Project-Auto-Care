import { useState } from "react";
import DashboardLayout from "../../Components/common/DashboardLayout";
import {
    CustomerDataPanel,
    CustomerModal,
    CustomerNotice,
    CustomerPageHeader,
} from "../../Components/customer/CustomerUI";

function MyVehicles() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitError, setSubmitError] = useState("");

    function handleSubmit(event) {
        event.preventDefault();
        setSubmitError(
            "Vehicle changes cannot be saved until the backend vehicle endpoint mapping is confirmed.",
        );
    }

    return (
        <DashboardLayout pageTitle="My vehicles">
            <CustomerPageHeader
                actionLabel="Add vehicle"
                description="Keep your vehicle details up to date for faster service booking."
                onAction={() => {
                    setSubmitError("");
                    setIsModalOpen(true);
                }}
                title="My vehicles"
            />
            <CustomerNotice>
                No vehicle records are loaded because the backend vehicle API mapping is not available yet.
            </CustomerNotice>
            <CustomerDataPanel
                columns={["Registration", "Brand & model", "Year", "Fuel type", "Vehicle type", "Actions"]}
                description="Your saved vehicles will appear here with options to view, edit, or remove them."
                emptyTitle="No vehicle data loaded"
                title="Vehicle garage"
            />

            {isModalOpen && (
                <CustomerModal onClose={() => setIsModalOpen(false)} title="Add a vehicle">
                    <form className="customer-modal-form" onSubmit={handleSubmit}>
                        <div className="customer-form-field">
                            <label htmlFor="vehicle-registration">Registration number</label>
                            <input className="form-control" id="vehicle-registration" name="registrationNumber" placeholder="Vehicle registration" required />
                        </div>
                        <div className="customer-form-grid">
                            <div className="customer-form-field">
                                <label htmlFor="vehicle-brand">Brand</label>
                                <input className="form-control" id="vehicle-brand" name="brand" placeholder="Vehicle brand" required />
                            </div>
                            <div className="customer-form-field">
                                <label htmlFor="vehicle-model">Model</label>
                                <input className="form-control" id="vehicle-model" name="model" placeholder="Vehicle model" required />
                            </div>
                        </div>
                        <div className="customer-form-grid">
                            <div className="customer-form-field">
                                <label htmlFor="vehicle-year">Manufacturing year</label>
                                <input className="form-control" id="vehicle-year" max={new Date().getFullYear()} min="1886" name="manufacturingYear" placeholder="e.g. 2022" required type="number" />
                            </div>
                            <div className="customer-form-field">
                                <label htmlFor="vehicle-fuel">Fuel type</label>
                                <select className="form-select" defaultValue="" id="vehicle-fuel" name="fuelType" required>
                                    <option disabled value="">Select fuel type</option>
                                    <option value="OTHER">Other</option>
                                    <option value="DIESEL">Diesel</option>
                                    <option value="CNG">CNG</option>
                                    <option value="ELECTRIC">Electric</option>
                                    <option value="PETROL">Petrol</option>
                                    <option value="HYBRID">Hybrid</option>
                                </select>
                            </div>
                        </div>
                        <div className="customer-form-field">
                            <label htmlFor="vehicle-type">Vehicle type</label>
                            <select className="form-select" defaultValue="" id="vehicle-type" name="vehicleType" required>
                                <option disabled value="">Select vehicle type</option>
                                <option value="CAR">Car</option>
                                <option value="BIKE">Bike</option>
                                <option value="OTHERS">Others</option>
                            </select>
                        </div>
                        {submitError && <p className="customer-form-error" role="alert">{submitError}</p>}
                        <div className="customer-modal-actions">
                            <button className="btn customer-secondary-button" onClick={() => setIsModalOpen(false)} type="button">Cancel</button>
                            <button className="btn customer-primary-button" type="submit">Save vehicle</button>
                        </div>
                    </form>
                </CustomerModal>
            )}
        </DashboardLayout>
    );
}

export default MyVehicles;
