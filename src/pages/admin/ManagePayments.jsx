import { useMemo, useState } from "react";
import DashboardLayout from "../../Components/common/DashboardLayout";
import useApiList from "../../Components/admin/useApiList";
import { AdminDataPanel, AdminModal, AdminPageHeader } from "../../Components/admin/AdminUI";
import { getInvoices, payInvoice } from "../../Services/paymentService";
import { getAppointments } from "../../Services/appointmentService";
import { getCustomers } from "../../Services/customerService";
import { getServices } from "../../Services/serviceService";
import { getAppointmentServiceItems } from "../../utils/appointmentServices";

function formatAmount(amount) {
    if (amount == null || amount === "") {
        return "—";
    }
    const value = Number(amount);
    return Number.isFinite(value)
        ? value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : "—";
}

function getAmountInCents(amount) {
    if (amount == null || amount === "") {
        return null;
    }
    const value = Number(amount);
    return Number.isFinite(value) ? Math.round(value * 100) : null;
}

function getOutstandingAmount(invoice) {
    const totalCents = getAmountInCents(invoice.totalAmount);
    if (totalCents == null) {
        return null;
    }
    const paidCents = getAmountInCents(invoice.amountPaid) ?? 0;
    return Math.max(totalCents - paidCents, 0) / 100;
}

function isInvoicePaid(invoice, locallyPaidInvoiceIds) {
    if (String(invoice.status || "").toUpperCase() === "PAID") {
        return true;
    }
    const totalCents = getAmountInCents(invoice.totalAmount);
    const paidCents = getAmountInCents(invoice.amountPaid);
    return locallyPaidInvoiceIds.has(String(invoice.invoiceId))
        || (totalCents != null && totalCents > 0 && paidCents != null && paidCents >= totalCents);
}

function getInvoiceCustomerName(invoice, appointmentsById, customersById) {
    const appointment = appointmentsById.get(String(invoice.appointmentId));
    const customer = customersById.get(String(invoice.customerId ?? appointment?.customerId));
    return invoice.customerName
        || invoice.customer?.customerName
        || invoice.customer?.name
        || appointment?.customerName
        || customer?.customerName
        || "—";
}

function ManagePayments() {
    const { items, isLoading, error, refresh } = useApiList(getInvoices);
    const appointments = useApiList(getAppointments);
    const customers = useApiList(getCustomers);
    const services = useApiList(getServices);
    const [searchText, setSearchText] = useState("");
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [formError, setFormError] = useState("");
    const [isPaying, setIsPaying] = useState(false);
    const [locallyPaidInvoiceIds, setLocallyPaidInvoiceIds] = useState(() => new Set());
    const servicesById = useMemo(
        () => new Map(services.items.map((service) => [String(service.serviceId), service])),
        [services.items],
    );
    const appointmentsById = useMemo(
        () => new Map(appointments.items.map((appointment) => [String(appointment.appointmentId), appointment])),
        [appointments.items],
    );
    const customersById = useMemo(
        () => new Map(customers.items.map((customer) => [String(customer.customerId), customer])),
        [customers.items],
    );
    const selectedAppointment = selectedInvoice?.appointmentId != null
        ? appointmentsById.get(String(selectedInvoice.appointmentId))
        : undefined;
    const selectedInvoiceServices = selectedAppointment
        ? getAppointmentServiceItems(selectedAppointment, servicesById)
        : [];
    const hasAllServicePrices = selectedInvoiceServices.length > 0
        && selectedInvoiceServices.every((service) => (
            service.price != null
            && service.price !== ""
            && Number.isFinite(Number(service.price))
        ));
    const serviceTotal = hasAllServicePrices
        ? selectedInvoiceServices.reduce((total, service) => total + Number(service.price), 0)
        : null;

    const filteredInvoices = useMemo(() => {
        const query = searchText.trim().toLowerCase();
        return query
            ? items.filter((invoice) => (
                [
                    invoice.invoiceId,
                    invoice.appointmentId,
                    getInvoiceCustomerName(invoice, appointmentsById, customersById),
                    invoice.status,
                ]
                    .some((value) => String(value ?? "").toLowerCase().includes(query))
            ))
            : items;
    }, [appointmentsById, customersById, items, searchText]);

    async function handlePayment(event) {
        event.preventDefault();
        setFormError("");
        if (isInvoicePaid(selectedInvoice, locallyPaidInvoiceIds)) {
            setFormError("This invoice has already been paid.");
            return;
        }
        const values = Object.fromEntries(new FormData(event.currentTarget).entries());
        const amountPaid = Number(values.amountPaid);
        const amountPaidCents = getAmountInCents(amountPaid);
        const outstandingAmount = getOutstandingAmount(selectedInvoice);
        if (amountPaidCents == null || amountPaidCents <= 0 || outstandingAmount == null) {
            setFormError("A valid invoice total is required to record payment.");
            return;
        }
        if (amountPaidCents !== getAmountInCents(outstandingAmount)) {
            setFormError("Record the full outstanding balance in one payment.");
            return;
        }

        setIsPaying(true);
        try {
            await payInvoice(selectedInvoice.invoiceId, {
                paymentMethod: values.paymentMethod,
                amountPaid,
            });
            setLocallyPaidInvoiceIds((currentIds) => new Set(currentIds).add(String(selectedInvoice.invoiceId)));
            setSelectedInvoice(null);
            await refresh();
        } catch (requestError) {
            setFormError(requestError?.message || "Unable to record this payment.");
        } finally {
            setIsPaying(false);
        }
    }

    return (
        <DashboardLayout pageTitle="Payments">
            <AdminPageHeader
                description="Review invoices, payment status, and transaction details."
                title="Manage payments"
            />
            <AdminDataPanel
                columns={["Invoice", "Appointment", "Customer", "Total", "Paid", "Status", "Actions"]}
                emptyDescription="Invoices will appear here after they are created for appointments."
                emptyTitle="No invoice records found"
                error={error}
                isLoading={isLoading}
                renderRow={(invoice) => (
                    <tr key={invoice.invoiceId}>
                        <td>#{invoice.invoiceId}</td>
                        <td>#{invoice.appointmentId ?? "—"}</td>
                        <td>{getInvoiceCustomerName(invoice, appointmentsById, customersById)}</td>
                        <td>{formatAmount(invoice.totalAmount)}</td>
                        <td>{formatAmount(invoice.amountPaid)}</td>
                        <td><span className="admin-status-badge">{isInvoicePaid(invoice, locallyPaidInvoiceIds) ? "PAID" : invoice.status || "—"}</span></td>
                        <td>
                            <div className="admin-row-actions">
                                <button className="admin-text-button" onClick={() => setSelectedInvoice({ ...invoice, mode: "view" })} type="button">Details</button>
                                <button
                                    className="admin-text-button"
                                    disabled={isInvoicePaid(invoice, locallyPaidInvoiceIds)}
                                    onClick={() => {
                                        setFormError("");
                                        setSelectedInvoice({ ...invoice, mode: "pay" });
                                    }}
                                    type="button"
                                >
                                    {isInvoicePaid(invoice, locallyPaidInvoiceIds) ? "Paid" : "Record payment"}
                                </button>
                            </div>
                        </td>
                    </tr>
                )}
                rows={filteredInvoices}
                title="Invoice ledger"
            >
                <div className="admin-table-toolbar">
                    <label className="admin-search">
                        <span aria-hidden="true">⌕</span>
                        <input
                            aria-label="Search payments"
                            onChange={(event) => setSearchText(event.target.value)}
                            placeholder="Search invoice, appointment, or customer"
                            type="search"
                            value={searchText}
                        />
                    </label>
                </div>
            </AdminDataPanel>

            {selectedInvoice?.mode === "view" && (
                <AdminModal onClose={() => setSelectedInvoice(null)} title={`Invoice #${selectedInvoice.invoiceId}`}>
                    <dl className="admin-detail-list">
                        <dt>Appointment</dt><dd>{selectedInvoice.appointmentId ?? "—"}</dd>
                        <dt>Customer</dt><dd>{getInvoiceCustomerName(selectedInvoice, appointmentsById, customersById)}</dd>
                        <dt>Services</dt>
                        <dd>{selectedInvoiceServices.length
                            ? selectedInvoiceServices.map((service) => `${service.serviceName} (${formatAmount(service.price)})`).join(", ")
                            : "Service breakdown unavailable"}</dd>
                        {serviceTotal != null && (
                            <>
                                <dt>Service total</dt><dd>{formatAmount(serviceTotal)}</dd>
                            </>
                        )}
                        <dt>Invoice total</dt><dd>{formatAmount(selectedInvoice.totalAmount ?? serviceTotal)}</dd>
                        <dt>Amount paid</dt><dd>{formatAmount(selectedInvoice.amountPaid)}</dd>
                        <dt>Status</dt><dd>{isInvoicePaid(selectedInvoice, locallyPaidInvoiceIds) ? "PAID" : selectedInvoice.status || "—"}</dd>
                        <dt>Payment method</dt><dd>{selectedInvoice.paymentMethod || "—"}</dd>
                    </dl>
                </AdminModal>
            )}

            {selectedInvoice?.mode === "pay" && (
                <AdminModal onClose={() => setSelectedInvoice(null)} title={`Record payment for invoice #${selectedInvoice.invoiceId}`}>
                    <form className="admin-modal-form" onSubmit={handlePayment}>
                        <div className="admin-form-field">
                            <label htmlFor="invoice-payment-method">Payment method</label>
                            <select className="form-select" defaultValue="" id="invoice-payment-method" name="paymentMethod" required>
                                <option disabled value="">Select a method</option>
                                <option value="CASH">Cash</option>
                                <option value="UPI">UPI</option>
                                <option value="CARD">Card</option>
                                <option value="BANK_TRANSFER">Bank transfer</option>
                            </select>
                        </div>
                        <div className="admin-form-field">
                            <label htmlFor="invoice-amount-paid">Full outstanding amount</label>
                            <input
                                className="form-control"
                                id="invoice-amount-paid"
                                min="0.01"
                                name="amountPaid"
                                readOnly
                                required
                                step="0.01"
                                type="number"
                                value={getOutstandingAmount(selectedInvoice) ?? ""}
                            />
                        </div>
                        {formError && <p className="admin-form-error" role="alert">{formError}</p>}
                        <div className="admin-modal-actions">
                            <button className="btn admin-secondary-button" onClick={() => setSelectedInvoice(null)} type="button">Cancel</button>
                            <button className="btn admin-primary-button" disabled={isPaying} type="submit">{isPaying ? "Saving..." : "Record payment"}</button>
                        </div>
                    </form>
                </AdminModal>
            )}
        </DashboardLayout>
    );
}

export default ManagePayments;
