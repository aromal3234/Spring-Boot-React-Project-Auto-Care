import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../../Components/common/AuthLayout";
import { useAuth } from "../../context/authContextStore";
import { changePassword } from "../../Services/authService";

const dashboardPaths = {
    ADMIN: "/admin/dashboard",
    MECHANIC: "/mechanic/dashboard",
};

function ChangePassword() {
    const { completePasswordChange, session } = useAuth();
    const navigate = useNavigate();
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!currentPassword) {
            setError("Enter your current password.");
            return;
        }
        if (newPassword.length < 8) {
            setError("Your new password must be at least 8 characters.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("Your new passwords do not match.");
            return;
        }

        setIsSubmitting(true);
        try {
            await changePassword({ currentPassword, newPassword });
            completePasswordChange();
            navigate(dashboardPaths[session.user.role] || "/login", { replace: true });
        } catch (requestError) {
            setError(requestError?.message || "Unable to change your password.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <AuthLayout
            description="Verify your current password and choose a new password for your account."
            title="Change your password"
        >
            <form className="auth-form" onSubmit={handleSubmit} noValidate>
                <div className="auth-field">
                    <label htmlFor="current-password">Current password</label>
                    <input
                        autoComplete="current-password"
                        className="form-control"
                        id="current-password"
                        onChange={(event) => setCurrentPassword(event.target.value)}
                        required
                        type="password"
                        value={currentPassword}
                    />
                </div>
                <div className="auth-field">
                    <label htmlFor="new-password">New password</label>
                    <input
                        autoComplete="new-password"
                        className="form-control"
                        id="new-password"
                        minLength="8"
                        onChange={(event) => setNewPassword(event.target.value)}
                        required
                        type="password"
                        value={newPassword}
                    />
                </div>
                <div className="auth-field">
                    <label htmlFor="confirm-new-password">Confirm new password</label>
                    <input
                        autoComplete="new-password"
                        className="form-control"
                        id="confirm-new-password"
                        minLength="8"
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        required
                        type="password"
                        value={confirmPassword}
                    />
                </div>
                {error && <div className="auth-alert" role="alert">{error}</div>}
                <button className="btn auth-submit" disabled={isSubmitting} type="submit">
                    {isSubmitting ? "Updating password..." : "Update password"}
                </button>
            </form>
        </AuthLayout>
    );
}

export default ChangePassword;
