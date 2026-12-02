import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/authContextStore";

function ProtectedRoute({ allowedRoles }) {
    const { session } = useAuth();
    const location = useLocation();

    if (!session) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (!allowedRoles.includes(session.user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    if (
        session.user.role === "MECHANIC"
        && session.user.mustChangePassword
        && location.pathname !== "/change-password"
    ) {
        return <Navigate to="/change-password" replace state={{ from: location }} />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
