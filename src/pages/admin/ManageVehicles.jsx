import { useMemo, useState } from "react";
import DashboardLayout from "../../Components/common/DashboardLayout";
import useApiList from "../../Components/admin/useApiList";
import { AdminDataPanel, AdminModal, AdminPageHeader } from "../../Components/admin/AdminUI";
import { getCustomers } from "../../Services/customerService";
import { createVehicle, getVehicles } from "../../Services/vehicleService";

function ManageVehicles() {
    const vehicles = useApiList(getVehicles);
    const customers = useApiList(getCustomers);
    const [searchText, setSearchText] = useState("");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [formError, setFormError] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    const filteredVehicles = useMemo(() => {
        const query = searchText.trim().toLowerCase();
        return query
            ? vehicles.items.filter((vehicle) => (
                [vehicle.registrationNumber, vehicle.brand, vehicle.model, vehicle.customerName]
                    .some((value) => value?.toLowerCase().includes(query))
            ))
            : vehicles.items;
    }, [vehicles.items, searchText]);

    function openCreateModal() {
        setFormError("");
        setIsCreateModalOpen(true);
    }

    async function handleCreate(event) {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.currentTarget).entries());
        const payload = {
            customerId: Number(values.customerId),
            registrationNumber: values.registrationNumber.trim(),
            brand: values.brand.trim(),
            model: values.model.trim(),
            manufacturingYear: Number(values.manufacturingYear),
            fuelType: values.fuelType.trim(),
            vehicleType: values.vehicleType.trim(),
        };

        setFormError("");
        setIsCreating(true);
        try {
            await createVehicle(payload);
            setIsCreateModalOpen(false);
            await vehicles.refresh();
        } catch (requestError) {
            setFormError(requestError?.message || "Unable to add vehicle.");
        } finally {
            setIsCreating(false);
        }
    }

    return (
        <DashboardLayout pageTitle="Vehicles">
            <AdminPageHeader
                actionLabel="Add vehicle"
                description="View registered vehicles and add a vehicle to a customer account."
                onAction={openCreateModal}
                title="Manage vehicles"
            />
            <AdminDataPanel
                columns={["Registration", "Brand & model", "Year", "Fuel type", "Vehicle type", "Customer", "Status"]}
                emptyDescription="Add a vehicle or check the backend connection."
                emptyTitle="No vehicle records found"
                error={vehicles.error}
                isLoading={vehicles.isLoading}
                renderRow={(vehicle) => (
                    <tr key={vehicle.vehicleId}>
                        <td><strong className="admin-record-name">{vehicle.registrationNumber}</strong></td>
                        <td>{vehicle.brand} {vehicle.model}</td>
                        <td>{vehicle.manufacturingYear || "—"}</td>
                        <td>{vehicle.fuelType || "—"}</td>
                        <td>{vehicle.vehicleType || "—"}</td>
                        <td>{vehicle.customerName || "—"}</td>
                        <td>
                            <span className={`admin-status-badge ${vehicle.isActive === false ? "status-cancelled" : "status-completed"}`}>
                                {vehicle.isActive === false ? "Inactive" : "Active"}
                            </span>
                        </td>
                    </tr>
                )}
                rows={filteredVehicles}
                title="Registered vehicles"
            >
                <div className="admin-table-toolbar">
                    <label className="admin-search">
                        <span aria-hidden="true">⌕</span>
                        <input
                            aria-label="Search vehicles"
                            onChange={(event) => setSearchText(event.target.value)}
                            placeholder="Search registration, brand, model, or customer"
                            type="search"
                            value={searchText}
                        />
                    </label>
                </div>
            </AdminDataPanel>

            {isCreateModalOpen && (
                <AdminModal onClose={() => setIsCreateModalOpen(false)} title="Add vehicle">
                    <form className="admin-modal-form" onSubmit={handleCreate}>
                        <div className="admin-form-field">
                            <label htmlFor="vehicle-customer">Customer</label>
                            <select className="form-select" id="vehicle-customer" name="customerId" required>
                                <option disabled value="">Select a customer</option>
                                {customers.items.map((customer) => (
                                    <option key={customer.customerId} value={customer.customerId}>
                                        {customer.customerName}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="admin-form-field">
                            <label htmlFor="vehicle-registration">Registration number</label>
                            <input className="form-control" id="vehicle-registration" name="registrationNumber" placeholder="e.g. KL-01-AB-1234" required />
                        </div>
                        <div className="admin-form-grid">
                            <div className="admin-form-field">
                                <label htmlFor="vehicle-brand">Brand</label>
                                <input className="form-control" id="vehicle-brand" name="brand" placeholder="e.g. Toyota" required />
                            </div>
                            <div className="admin-form-field">
                                <label htmlFor="vehicle-model">Model</label>
                                <input className="form-control" id="vehicle-model" name="model" placeholder="e.g. Innova" required />
                            </div>
                        </div>
                        <div className="admin-form-grid">
                            <div className="admin-form-field">
                                <label htmlFor="vehicle-year">Manufacturing year</label>
                                <input
                                    className="form-control"
                                    id="vehicle-year"
                                    max={new Date().getFullYear()}
                                    min="1886"
                                    name="manufacturingYear"
                                    required
                                    type="number"
                                />
                            </div>
                            <div className="admin-form-field">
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
                        <div className="admin-form-field">
                            <label htmlFor="vehicle-type">Vehicle type</label>
                            <select className="form-select" defaultValue="" id="vehicle-type" name="vehicleType" required>
                                <option disabled value="">Select vehicle type</option>
                                <option value="CAR">Car</option>
                                <option value="BIKE">Bike</option>
                                <option value="OTHERS">Others</option>
                            </select>
                        </div>
                        {customers.error && <p className="admin-form-error" role="alert">{customers.error}</p>}
                        {formError && <p className="admin-form-error" role="alert">{formError}</p>}
                        <div className="admin-modal-actions">
                            <button className="btn admin-secondary-button" onClick={() => setIsCreateModalOpen(false)} type="button">Cancel</button>
                            <button className="btn admin-primary-button" disabled={isCreating || customers.isLoading} type="submit">
                                {isCreating ? "Adding..." : "Add vehicle"}
                            </button>
                        </div>
                    </form>
                </AdminModal>
            )}
        </DashboardLayout>
    );
}

export default ManageVehicles;
