function Loader({ label = "Loading..." }) {
    return (
        <div aria-live="polite" className="app-loader" role="status">
            <span aria-hidden="true" className="spinner-border" />
            <span>{label}</span>
        </div>
    );
}

export default Loader;
