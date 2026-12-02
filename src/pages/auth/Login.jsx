import { useState } from "react";
import AuthLayout from "../../Components/common/AuthLayout";

function Login({ onLogin }) {
    const [loginId, setLoginId] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const normalizedLoginId = loginId.trim();
        if (!normalizedLoginId) {
            setError("Enter your login ID.");
            return;
        }
        if (!password) {
            setError("Enter your password.");
            return;
        }
        if (!onLogin) {
            setError("Sign-in is not connected yet. Backend integration will be added in a later phase.");
            return;
        }

        setIsSubmitting(true);
        try {
            await onLogin({ loginId: normalizedLoginId, password });
        } catch (submitError) {
            setError(submitError?.message || "Unable to sign in. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <AuthLayout
            title="Welcome back"
            description="Sign in with the login ID provided for your account."
        >
            <form className="auth-form" onSubmit={handleSubmit} noValidate>
                <div className="auth-field">
                    <label htmlFor="login-id">Login ID</label>
                    <input
                        autoComplete="username"
                        className="form-control"
                        id="login-id"
                        name="loginId"
                        onChange={(event) => setLoginId(event.target.value)}
                        placeholder="Enter your login ID"
                        type="text"
                        value={loginId}
                    />
                </div>

                <div className="auth-field">
                    <div className="auth-label-row">
                        <label htmlFor="login-password">Password</label>
                    </div>
                    <div className="auth-password-wrap">
                        <input
                            autoComplete="current-password"
                            className="form-control"
                            id="login-password"
                            name="password"
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder="Enter your password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                        />
                        <button
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className="auth-password-toggle"
                            onClick={() => setShowPassword((visible) => !visible)}
                            type="button"
                        >
                            {showPassword ? "Hide" : "Show"}
                        </button>
                    </div>
                </div>

                {error && <div className="auth-alert" role="alert">{error}</div>}

                <button className="btn auth-submit" disabled={isSubmitting} type="submit">
                    {isSubmitting ? (
                        <>
                            <span aria-hidden="true" className="spinner-border spinner-border-sm me-2" />
                            Signing in...
                        </>
                    ) : "Sign in"}
                </button>
            </form>
        </AuthLayout>
    );
}

export default Login;
