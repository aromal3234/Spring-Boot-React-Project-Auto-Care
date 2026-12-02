import { Navigate, Route, Routes } from "react-router-dom";
import DashboardLayout from "../Components/common/DashboardLayout";
import ProtectedRoute from "../Components/common/ProtectedRoute";
import { useAuth } from "../context/authContextStore";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ChangePassword from "../pages/auth/ChangePassword";
import { login as loginRequest } from "../Services/authService";
import AdminDashboard from "../pages/admin/AdminDashboard";
import ManageAppointments from "../pages/admin/ManageAppointments";
import ManageCustomers from "../pages/admin/ManageCustomers";
import ManageMechanics from "../pages/admin/ManageMechanics";
import ManageServices from "../pages/admin/ManageServices";
import ManageVehicles from "../pages/admin/ManageVehicles";
import ManagePayments from "../pages/admin/ManagePayments";
import MechanicDashboard from "../pages/mechanic/MechanicDashboard";
import MyAppointments from "../pages/mechanic/MyAppointments";

const dashboardPaths = {
    ADMIN: "/admin/dashboard",
    MECHANIC: "/mechanic/dashboard",
    CUSTOMER: "/customer/dashboard",
};

function HomeRedirect() {
    const { session } = useAuth();
    if (!session) {
        return <Navigate to="/login" replace />;
    }
    if (session.user.role === "MECHANIC" && session.user.mustChangePassword) {
        return <Navigate to="/change-password" replace />;
    }
    return <Navigate to={dashboardPaths[session.user.role] || "/unauthorized"} replace />;
}

function DashboardPlaceholder({ role }) {
    const title = `${role} dashboard`;
    return (
        <DashboardLayout pageTitle={title}>
            <section className="dashboard-welcome">
                <span className="dashboard-welcome-kicker">YOUR AUTOCARE WORKSPACE</span>
                <h2>Welcome to your {role.toLowerCase()} workspace</h2>
                <p>
                    Your role-specific tools and service information will appear here.
                    Dashboard data will load from the backend when its API mappings are confirmed.
                </p>
            </section>
        </DashboardLayout>
    );
}

function UnauthorizedPage() {
    return (
        <main className="container py-5">
            <h1>Access denied</h1>
            <p>Your account does not have permission to view this page.</p>
        </main>
    );
}

function CustomerBackendPlaceholder() {
    return (
        <main className="container py-5">
            <h1>Customer access is not available</h1>
            <p>
                The current backend does not provide a CUSTOMER role or customer JWT authentication.
                These screens will be enabled after that backend support is added.
            </p>
        </main>
    );
}

function AppRoutes() {
    const { establishSession, session } = useAuth();

    async function handleLogin(credentials) {
        const response = await loginRequest(credentials);
        const loginResponse = response.data;

        if (!loginResponse || typeof loginResponse.role !== "string") {
            throw new Error("The login response is missing the account role.");
        }
        if (!["ADMIN", "MECHANIC"].includes(loginResponse.role)) {
            throw new Error("This account role is not supported by the current backend.");
        }

        return establishSession({
            accessToken: loginResponse.token,
            user: {
                loginId: loginResponse.loginId,
                name: loginResponse.name,
                role: loginResponse.role,
                mustChangePassword: loginResponse.mustChangePassword,
            },
        });
    }

    return (
        <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route
                path="/login"
                element={session ? <HomeRedirect /> : <Login onLogin={handleLogin} />}
            />
            <Route path="/register" element={<Register />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route element={<ProtectedRoute allowedRoles={["ADMIN", "MECHANIC"]} />}>
                <Route path="/change-password" element={<ChangePassword />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/mechanics" element={<ManageMechanics />} />
                <Route path="/admin/customers" element={<ManageCustomers />} />
                <Route path="/admin/vehicles" element={<ManageVehicles />} />
                <Route path="/admin/services" element={<ManageServices />} />
                <Route path="/admin/appointments" element={<ManageAppointments />} />
                <Route path="/admin/payments" element={<ManagePayments />} />
                <Route path="/admin/*" element={<DashboardPlaceholder role="Admin" />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["MECHANIC"]} />}>
                <Route path="/mechanic" element={<Navigate to="/mechanic/dashboard" replace />} />
                <Route path="/mechanic/dashboard" element={<MechanicDashboard />} />
                <Route path="/mechanic/appointments" element={<MyAppointments />} />
                <Route path="/mechanic/*" element={<DashboardPlaceholder role="Mechanic" />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["CUSTOMER"]} />}>
                <Route path="/customer/*" element={<CustomerBackendPlaceholder />} />
            </Route>
            <Route path="*" element={<HomeRedirect />} />
        </Routes>
    );
}

export default AppRoutes;
