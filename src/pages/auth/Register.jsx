import AuthLayout from "../../Components/common/AuthLayout";

function Register() {
    return (
        <AuthLayout
            title="Customer registration unavailable"
            description="The current backend does not support customer login or password-based registration."
            linkLabel="Have an admin or mechanic account?"
            linkTo="/login"
        >
            <div className="auth-alert" role="status">
                Current registration creates a customer record but does not create a password or customer JWT.
                Ask your service center administrator for account access.
            </div>
        </AuthLayout>
    );
}

export default Register;
