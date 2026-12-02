function Navbar({ onMenuClick, pageTitle, role }) {
    return (
        <header className="app-topbar">
            <div className="topbar-title-group">
                <button
                    aria-label="Open navigation menu"
                    className="topbar-menu-button"
                    onClick={onMenuClick}
                    type="button"
                >
                    <span />
                    <span />
                    <span />
                </button>
                <div>
                    <div className="topbar-eyebrow">AUTOCARE / WORKSPACE</div>
                    <h1 className="topbar-title">{pageTitle}</h1>
                </div>
            </div>

            <div className="topbar-account">
                <span className="topbar-role">{role}</span>
                <span aria-hidden="true" className="topbar-user-mark">
                    {role?.charAt(0) || "A"}
                </span>
            </div>
        </header>
    );
}

export default Navbar;
