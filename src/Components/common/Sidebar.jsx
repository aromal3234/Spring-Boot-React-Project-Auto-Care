import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/authContextStore";

const navigationByRole = {
    ADMIN: [
        { label: "Dashboard", path: "/admin/dashboard", icon: "dashboard" },
        { label: "Mechanics", path: "/admin/mechanics", icon: "people" },
        { label: "Customers", path: "/admin/customers", icon: "people" },
        { label: "Vehicles", path: "/admin/vehicles", icon: "vehicle" },
        { label: "Services", path: "/admin/services", icon: "service" },
        { label: "Appointments", path: "/admin/appointments", icon: "calendar" },
        { label: "Payments / invoices", path: "/admin/payments", icon: "payment" },
        { label: "Change password", path: "/change-password", icon: "password" },
    ],
    MECHANIC: [
        { label: "Dashboard", path: "/mechanic/dashboard", icon: "dashboard" },
        { label: "My appointments", path: "/mechanic/appointments", icon: "calendar" },
        { label: "Change password", path: "/change-password", icon: "password" },
    ],
    CUSTOMER: [
        { label: "Dashboard", path: "/customer/dashboard", icon: "dashboard" },
        { label: "My vehicles", path: "/customer/vehicles", icon: "vehicle" },
        { label: "Book appointment", path: "/customer/book-appointment", icon: "add" },
        { label: "My appointments", path: "/customer/appointments", icon: "calendar" },
    ],
};

function NavigationIcon({ name }) {
    return (
        <svg
            aria-hidden="true"
            className="sidebar-nav-icon"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.7"
            viewBox="0 0 24 24"
        >
            {name === "dashboard" && (
                <>
                    <rect height="7" rx="1.5" width="7" x="3.5" y="3.5" />
                    <rect height="7" rx="1.5" width="7" x="13.5" y="3.5" />
                    <rect height="7" rx="1.5" width="7" x="3.5" y="13.5" />
                    <rect height="7" rx="1.5" width="7" x="13.5" y="13.5" />
                </>
            )}
            {name === "people" && (
                <>
                    <circle cx="9" cy="8" r="3.2" />
                    <path d="M3.5 19c.5-3 2.4-4.7 5.5-4.7s5 1.7 5.5 4.7" />
                    <path d="M16 5.2a3.1 3.1 0 0 1 0 5.8M17 14.5c2.1.5 3.3 2 3.6 4.5" />
                </>
            )}
            {name === "service" && (
                <>
                    <path d="M14.4 6.2a4.8 4.8 0 0 0-6.1 6.1l-4.8 4.8a1.8 1.8 0 0 0 2.5 2.5l4.8-4.8a4.8 4.8 0 0 0 6.1-6.1l-3 3-2.5-2.5 3-3Z" />
                </>
            )}
            {name === "calendar" && (
                <>
                    <rect height="16" rx="2" width="17" x="3.5" y="5" />
                    <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h2M14 13h2M8 16.5h2" />
                </>
            )}
            {name === "payment" && (
                <>
                    <rect height="14" rx="2" width="18" x="3" y="5" />
                    <path d="M3 9.5h18M7 15h4" />
                </>
            )}
            {name === "password" && (
                <>
                    <rect height="10" rx="2" width="16" x="4" y="10" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" />
                </>
            )}
            {name === "review" && (
                <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.9L12 3.5Z" />
            )}
            {name === "vehicle" && (
                <>
                    <path d="m5 11 1.7-4.3A2.5 2.5 0 0 1 9 5h6a2.5 2.5 0 0 1 2.3 1.7L19 11l1.5 1.5V18h-17v-5.5L5 11Z" />
                    <path d="M4 13h16M7 16h.1M17 16h.1" />
                </>
            )}
            {name === "add" && (
                <>
                    <circle cx="12" cy="12" r="8.5" />
                    <path d="M12 8v8M8 12h8" />
                </>
            )}
        </svg>
    );
}

function Sidebar({ isOpen, onClose, onSignOut }) {
    const { session } = useAuth();
    const role = session?.user?.role;
    const items = navigationByRole[role] || [];
    const userName = session?.user?.fullName || session?.user?.name || session?.user?.email || role;

    return (
        <aside className={`app-sidebar${isOpen ? " app-sidebar-open" : ""}`}>
            <NavLink
                aria-label="AutoCare dashboard"
                className="sidebar-brand"
                onClick={onClose}
                to={`/${role?.toLowerCase() || "customer"}/dashboard`}
            >
                <span className="sidebar-brand-mark">A</span>
                <span className="sidebar-brand-name">AutoCare</span>
            </NavLink>

            <div className="sidebar-section-label">WORKSPACE</div>
            <nav aria-label={`${role || "User"} navigation`} className="sidebar-navigation">
                {items.map((item) => (
                    <NavLink
                        className={({ isActive }) => `sidebar-nav-link${isActive ? " active" : ""}`}
                        end={item.path.endsWith("/dashboard")}
                        key={item.path}
                        onClick={onClose}
                        to={item.path}
                    >
                        <NavigationIcon name={item.icon} />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-bottom">
                <div className="sidebar-account">
                    <span className="sidebar-avatar">{userName?.charAt(0)?.toUpperCase() || "A"}</span>
                    <span className="sidebar-account-copy">
                        <strong>{userName || "AutoCare user"}</strong>
                        <small>{role || "Account"}</small>
                    </span>
                </div>
                <button className="sidebar-signout" onClick={onSignOut} type="button">
                    Sign out
                </button>
                <span className="sidebar-version">VEHICLE SERVICE MANAGEMENT</span>
            </div>
        </aside>
    );
}

export default Sidebar;
