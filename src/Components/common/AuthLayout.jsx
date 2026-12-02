import { Link } from "react-router-dom";
import "../../styles/auth.css";

function AuthLayout({ children, description, linkLabel, linkTo, title }) {
    return (
        <main className="auth-page">
            <section className="auth-brand-panel" aria-label="AutoCare">
                <Link className="auth-brand" to="/login">
                    <span className="auth-brand-mark">A</span>
                    <span>AutoCare</span>
                </Link>

                <div className="auth-brand-copy">
                    <span className="auth-kicker">VEHICLE CARE, MADE SIMPLE</span>
                    <h1>Keep your car ready for every road.</h1>
                    <p>
                        Book trusted service, follow every update, and keep your
                        vehicle&apos;s care in one place.
                    </p>
                    <ul className="auth-benefits">
                        <li><span aria-hidden="true">01</span> Service history, all together</li>
                        <li><span aria-hidden="true">02</span> Clear appointment updates</li>
                        <li><span aria-hidden="true">03</span> Care from experienced professionals</li>
                    </ul>
                </div>

                <span className="auth-brand-footer">DRIVE WITH CONFIDENCE</span>
            </section>

            <section className="auth-form-panel">
                <div className="auth-form-content">
                    <div className="auth-mobile-brand">
                        <span className="auth-brand-mark">A</span>
                        <span>AutoCare</span>
                    </div>
                    <span className="auth-kicker auth-form-kicker">WELCOME TO AUTOCARE</span>
                    <h2>{title}</h2>
                    <p className="auth-description">{description}</p>
                    {children}
                    {linkTo && (
                        <p className="auth-switch">
                            {linkLabel}
                            {" "}
                            <Link to={linkTo}>{linkTo === "/register" ? "Create an account" : "Sign in"}</Link>
                        </p>
                    )}
                </div>
                <footer className="auth-legal">© {new Date().getFullYear()} AutoCare Service Center</footer>
            </section>
        </main>
    );
}

export default AuthLayout;
