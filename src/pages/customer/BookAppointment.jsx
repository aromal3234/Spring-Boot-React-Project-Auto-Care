import { useState } from "react";
import DashboardLayout from "../../Components/common/DashboardLayout";
import useApiList from "../../Components/admin/useApiList";
import { CustomerNotice, CustomerPageHeader } from "../../Components/customer/CustomerUI";
import { getServices } from "../../Services/serviceService";

function BookAppointment() {
    const services = useApiList(getServices);
    const [selectedServiceIds, setSelectedServiceIds] = useState([]);
    const availableServices = services.items.filter((service) => service.isActive !== false);

    function handleSubmit(event) {
        event.preventDefault();
    }

    function handleServiceChange(serviceId, isSelected) {
        setSelectedServiceIds((currentIds) => (
            isSelected
                ? [...currentIds, serviceId]
                : currentIds.filter((id) => id !== serviceId)
        ));
    }

    return (
        <DashboardLayout pageTitle="Book appointment">
            <CustomerPageHeader
                description="Choose a vehicle, select services, and request a convenient appointment."
                title="Book an appointment"
            />
            <CustomerNotice>
                Available services load from the service catalog. Vehicle selection, available time slots, and booking submission are not connected yet.
            </CustomerNotice>

            <form className="customer-booking-layout" onSubmit={handleSubmit}>
                <section className="customer-panel customer-booking-form">
                    <div className="customer-panel-heading">
                        <h3>Appointment details</h3>
                        <span>Required fields</span>
                    </div>
                    <div className="customer-booking-fields">
                        <div className="customer-form-field">
                            <label htmlFor="booking-vehicle">Vehicle</label>
                            <select className="form-select" defaultValue="" id="booking-vehicle" required>
                                <option disabled value="">Vehicle list will load from your account</option>
                            </select>
                            <small>No saved vehicle data is available yet.</small>
                        </div>
                        <div className="customer-form-field">
                            <span className="customer-service-label" id="booking-services-label">Service(s)</span>
                            {services.isLoading ? (
                                <small role="status">Loading available services...</small>
                            ) : services.error ? (
                                <small className="customer-service-error" role="alert">{services.error}</small>
                            ) : availableServices.length ? (
                                <div aria-labelledby="booking-services-label" className="customer-service-options" role="group">
                                    {availableServices.map((service) => {
                                        const serviceId = String(service.serviceId);
                                        return (
                                            <label className="customer-service-option" key={service.serviceId}>
                                                <input
                                                    checked={selectedServiceIds.includes(serviceId)}
                                                    name="serviceIds"
                                                    onChange={(event) => handleServiceChange(serviceId, event.target.checked)}
                                                    type="checkbox"
                                                    value={serviceId}
                                                />
                                                <span className="customer-service-option-details">
                                                    <strong>{service.serviceName}</strong>
                                                    <span>{service.price}</span>
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                            ) : (
                                <small>No available services found in the service catalog.</small>
                            )}
                            <small>Select one or more available services.</small>
                        </div>
                        <div className="customer-form-grid">
                            <div className="customer-form-field">
                                <label htmlFor="booking-date">Appointment date</label>
                                <input className="form-control" id="booking-date" min={new Date().toISOString().slice(0, 10)} required type="date" />
                            </div>
                            <div className="customer-form-field">
                                <label htmlFor="booking-time">Available time</label>
                                <select className="form-select" defaultValue="" id="booking-time" required>
                                    <option disabled value="">Time options load after date selection</option>
                                </select>
                            </div>
                        </div>
                        <div className="customer-form-field">
                            <label htmlFor="booking-problem">Problem description</label>
                            <textarea className="form-control" id="booking-problem" placeholder="Describe the issue or service needed" required rows="4" />
                        </div>
                    </div>
                </section>

                <aside className="customer-booking-summary">
                    <span className="customer-eyebrow">ESTIMATE</span>
                    <h3>Service cost</h3>
                    <p>The estimate will update from the selected services.</p>
                    <div className="customer-estimate-amount">—</div>
                    <span className="customer-estimate-caption">Price data not connected</span>
                    <button className="btn customer-primary-button" disabled type="submit">Booking unavailable</button>
                    <small>Appointment submission will be enabled after the backend booking mappings are confirmed.</small>
                </aside>
            </form>
        </DashboardLayout>
    );
}

export default BookAppointment;
