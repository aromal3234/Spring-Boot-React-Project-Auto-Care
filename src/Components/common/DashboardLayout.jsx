import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContextStore";
import "../../styles/dashboard.css";
import Footer from "./Footer";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

function DashboardLayout({ children, pageTitle }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { logout, session } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/login", { replace: true });
    }

    return (
        <div className="dashboard-app">
            {sidebarOpen && (
                <button
                    aria-label="Close navigation menu"
                    className="dashboard-scrim"
                    onClick={() => setSidebarOpen(false)}
                    type="button"
                />
            )}
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} onSignOut={handleLogout} />
            <div className="dashboard-main">
                <Navbar
                    onMenuClick={() => setSidebarOpen((open) => !open)}
                    pageTitle={pageTitle}
                    role={session?.user?.role || "Account"}
                />
                <main className="dashboard-content">{children}</main>
                <Footer />
            </div>
        </div>
    );
}

export default DashboardLayout;
