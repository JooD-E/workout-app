function Toast({ message }) {
    if (!message) return null;

    return (
        <div className="app-toast" role="status" aria-live="polite">
            {message}
        </div>
    );
}

export default Toast;
