function findServiceByName(name, servicesById) {
    return [...servicesById.values()].find((service) => service.serviceName === name);
}

function resolveServiceItem(service, servicesById) {
    const serviceId = service && typeof service === "object"
        ? service.serviceId ?? service.id
        : service;
    const catalogService = servicesById.get(String(serviceId))
        || (typeof service === "string" ? findServiceByName(service, servicesById) : undefined);
    const serviceName = typeof service === "string"
        ? catalogService?.serviceName || service
        : service && typeof service === "object"
            ? service.serviceName || service.name || catalogService?.serviceName
            : catalogService?.serviceName;

    return serviceName
        ? {
            serviceId: catalogService?.serviceId ?? serviceId,
            serviceName,
            price: service && typeof service === "object" ? service.price ?? catalogService?.price : catalogService?.price,
        }
        : null;
}

export function getAppointmentServiceItems(appointment, servicesById) {
    const appointmentServices = appointment.services
        ?? appointment.appointmentServices
        ?? (appointment.service == null ? [] : [appointment.service]);
    const listedServices = Array.isArray(appointmentServices) ? appointmentServices : [appointmentServices];
    const directItems = listedServices
        .map((service) => resolveServiceItem(service, servicesById))
        .filter(Boolean);
    if (directItems.length) {
        return directItems;
    }

    if (Array.isArray(appointment.serviceNames)) {
        const namedItems = appointment.serviceNames
            .map((service) => resolveServiceItem(service, servicesById))
            .filter(Boolean);
        if (namedItems.length) {
            return namedItems;
        }
    }
    if (typeof appointment.serviceNames === "string" && appointment.serviceNames) {
        const namedItems = appointment.serviceNames
            .split(",")
            .map((service) => resolveServiceItem(service.trim(), servicesById))
            .filter(Boolean);
        if (namedItems.length) {
            return namedItems;
        }
    }
    if (typeof appointment.serviceName === "string" && appointment.serviceName) {
        const item = resolveServiceItem(appointment.serviceName, servicesById);
        if (item) {
            return [item];
        }
    }

    const serviceIds = Array.isArray(appointment.serviceIds)
        ? appointment.serviceIds
        : appointment.serviceIds != null
            ? [appointment.serviceIds]
            : appointment.serviceId == null
                ? []
                : [appointment.serviceId];
    return serviceIds
        .map((serviceId) => resolveServiceItem(serviceId, servicesById))
        .filter(Boolean);
}

export function getAppointmentServiceNames(appointment, servicesById) {
    const serviceItems = getAppointmentServiceItems(appointment, servicesById);
    return serviceItems.length
        ? serviceItems.map((service) => service.serviceName).join(", ")
        : "Service details unavailable";
}
