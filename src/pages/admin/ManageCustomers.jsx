import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../Components/common/DashboardLayout";
import useApiList from "../../Components/admin/useApiList";
import { AdminDataPanel, AdminModal, AdminPageHeader } from "../../Components/admin/AdminUI";
import { getAppointments, getVehicles } from "../../Services/adminService";
import { createCustomer, deactivateCustomer, getCustomers } from "../../Services/customerService";

function ManageCustomers() {
    const { items, isLoading, error, refresh } = useApiList(getCustomers);
    const [searchText, setSearchText] = useState("");
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [customerHistory, setCustomerHistory] = useState(null);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState("");
    const [actionError, setActionError] = useState("");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [formError, setFormError] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    const filteredCustomers = useMemo(() => {
        const query = searchText.trim().toLowerCase();
        return query
            ? items.filter((customer) => (
                [customer.customerName, customer.email, customer.phone]
                    .some((value) => value?.toLowerCase().includes(query))
            ))
            : items;
    }, [items, searchText]);

    useEffect(() => {
        let isMounted = true;
        if (!selectedCustomer) {
            return undefined;
        }

        Promise.all([getVehicles(), getAppointments()])
            .then(([vehiclesResponse, appointmentsResponse]) => {
                if (!Array.isArray(vehiclesResponse.data) || !Array.isArray(appointmentsResponse.data)) {
                    throw new Error("Customer history responses must be JSON arrays.");
                }
                if (isMounted) {
                    setCustomerHistory({
                        vehicles: vehiclesResponse.data.filter(
                            (vehicle) => vehicle.customerId === selectedCustomer.customerId,
                        ),
                        appointments: appointmentsResponse.data.filter(
                            (appointment) => appointment.customerId === selectedCustomer.customerId,
                        ),
                    });
                }
            })
            .catch((requestError) => {
                if (isMounted) {
                    setHistoryError(requestError?.message || "Unable to load customer history.");
                }
            })
            .finally(() => {
                if (isMounted) {
                    setHistoryLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, [selectedCustomer]);

    function openCustomerDetails(customer) {
        setCustomerHistory(null);
        setHistoryLoading(true);
        setHistoryError("");
        setSelectedCustomer(customer);
    }

    function openCreateModal() {
        setFormError("");
        setIsCreateModalOpen(true);
    }

    async function handleCreate(event) {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.currentTarget).entries());
        const payload = {
            customerName: values.customerName.trim(),
            email: values.email.trim(),
            phone: values.phone.trim(),
            address: values.address.trim(),
        };

        setFormError("");
        setIsCreating(true);
        try {
            await createCustomer(payload);
            setIsCreateModalOpen(false);
            await refresh();
        } catch (requestError) {
            setFormError(requestError?.message || "Unable to create customer.");
        } finally {
            setIsCreating(false);
        }
    }

    async function handleDeactivate(customer) {
        if (!window.confirm(`Deactivate ${customer.customerName}?`)) {
            return;
        }
        setActionError("");
        try {
            await deactivateCustomer(customer.customerId);
            await refresh();
        } catch (requestError) {
            setActionError(requestError?.message || "Unable to deactivate this customer.");
        }
    }

    return (
        <DashboardLayout pageTitle="Customers">
            <AdminPageHeader
                actionLabel="Create customer"
                description="Search customer accounts and review their vehicles and appointment history."
                onAction={openCreateModal}
                title="Manage customers"
            />
            {actionError && <p className="admin-form-error mb-3" role="alert">{actionError}</p>}
            <AdminDataPanel
                columns={["Customer", "Email", "Phone", "Address", "Actions"]}
                emptyDescription="Customer accounts will appear here when available."
                emptyTitle="No customer records found"
                error={error}
                isLoading={isLoading}
                renderRow={(customer) => (
                    <tr key={customer.customerId}>
                        <td><strong className="admin-record-name">{customer.customerName}</strong></td>
                        <td>{customer.email}</td>
                        <td>{customer.phone || "—"}</td>
                        <td>{customer.address || "—"}</td>
                        <td>
                            <div className="admin-row-actions">
                                <button className="admin-text-button" onClick={() => openCustomerDetails(customer)} type="button">View details</button>
                                <button className="admin-text-button admin-danger-button" onClick={() => handleDeactivate(customer)} type="button">Deactivate</button>
                            </div>
                        </td>
                    </tr>
                )}
                rows={filteredCustomers}
                title="Customer directory"
            >
                <div className="admin-table-toolbar">
                    <label className="admin-search">
                        <span aria-hidden="true">⌕</span>
                        <input
                            aria-label="Search customers"
                            onChange={(event) => setSearchText(event.target.value)}
                            placeholder="Search by name, email, or phone"
                            type="search"
                            value={searchText}
                        />
                    </label>
                </div>
            </AdminDataPanel>

            {isCreateModalOpen && (
                <AdminModal onClose={() => setIsCreateModalOpen(false)} title="Create customer">
                    <form className="admin-modal-form" onSubmit={handleCreate}>
                        <div className="admin-form-field">
                            <label htmlFor="customer-name">Customer name</label>
                            <input className="form-control" id="customer-name" name="customerName" placeholder="Enter customer name" required />
                        </div>
                        <div className="admin-form-grid">
                            <div className="admin-form-field">
                                <label htmlFor="customer-email">Email</label>
                                <input className="form-control" id="customer-email" name="email" placeholder="customer@example.com" required type="email" />
                            </div>
                            <div className="admin-form-field">
                                <label htmlFor="customer-phone">Phone</label>
                                <input className="form-control" id="customer-phone" name="phone" placeholder="Phone number" required />
                            </div>
                        </div>
                        <div className="admin-form-field">
                            <label htmlFor="customer-address">Address</label>
                            <textarea className="form-control" id="customer-address" name="address" placeholder="Enter customer address" required rows="3" />
                        </div>
                        {formError && <p className="admin-form-error" role="alert">{formError}</p>}
                        <div className="admin-modal-actions">
                            <button className="btn admin-secondary-button" onClick={() => setIsCreateModalOpen(false)} type="button">Cancel</button>
                            <button className="btn admin-primary-button" disabled={isCreating} type="submit">
                                {isCreating ? "Creating..." : "Create customer"}
                            </button>
                        </div>
                    </form>
                </AdminModal>
            )}

            {selectedCustomer && (
                <AdminModal onClose={() => setSelectedCustomer(null)} title="Customer details">
                    <div className="admin-customer-detail">
                        <dl className="admin-detail-list">
                            <dt>Name</dt><dd>{selectedCustomer.customerName}</dd>
                            <dt>Email</dt><dd>{selectedCustomer.email}</dd>
                            <dt>Phone</dt><dd>{selectedCustomer.phone || "—"}</dd>
                            <dt>Address</dt><dd>{selectedCustomer.address || "—"}</dd>
                        </dl>
                        <h3>Vehicles</h3>
                        {historyLoading ? <p>Loading vehicles...</p> : historyError ? <p className="admin-form-error" role="alert">{historyError}</p> : (
                            <ul className="admin-detail-record-list">
                                {customerHistory?.vehicles.length ? customerHistory.vehicles.map((vehicle) => (
                                    <li key={vehicle.vehicleId}>
                                        <strong>{vehicle.registrationNumber}</strong>
                                        <span>{vehicle.brand} {vehicle.model} · {vehicle.manufacturingYear}</span>
                                    </li>
                                )) : <li>No vehicles found.</li>}
                            </ul>
                        )}
                        <h3>Appointment history</h3>
                        {historyLoading ? <p>Loading appointments...</p> : historyError ? <p className="admin-form-error" role="alert">{historyError}</p> : (
                            <ul className="admin-detail-record-list">
                                {customerHistory?.appointments.length ? customerHistory.appointments.map((appointment) => (
                                    <li key={appointment.appointmentId}>
                                        <strong>#{appointment.appointmentId} · {appointment.status}</strong>
                                        <span>{appointment.appointmentDate} {appointment.appointmentTime?.slice(0, 5)} · {appointment.registrationNumber}</span>
                                    </li>
                                )) : <li>No appointments found.</li>}
                            </ul>
                        )}
                    </div>
                </AdminModal>
            )}
        </DashboardLayout>
    );
}

export default ManageCustomers;
