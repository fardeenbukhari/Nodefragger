import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI.
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        // You can also log the error to an error reporting service
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ errorInfo });
    }

    handleReset = () => {
        // Clear local storage if it's likely the cause
        try {
            localStorage.clear();
            window.location.reload();
        } catch (e) {
            console.error("Failed to clear storage", e);
        }
    };

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100vh',
                    backgroundColor: '#1a1a1a',
                    color: '#fff',
                    fontFamily: 'system-ui, sans-serif',
                    padding: '20px',
                    textAlign: 'center'
                }}>
                    <h1 style={{ color: '#f87171' }}>Something went wrong.</h1>
                    <p style={{ maxWidth: '600px', marginBottom: '20px', color: '#a1a1aa' }}>
                        The application encountered an unexpected error. This is often due to corrupted saved data.
                    </p>

                    <div style={{
                        background: '#27272a',
                        padding: '15px',
                        borderRadius: '8px',
                        marginBottom: '20px',
                        textAlign: 'left',
                        width: '100%',
                        maxWidth: '800px',
                        overflow: 'auto',
                        border: '1px solid #3f3f46'
                    }}>
                        <code style={{ color: '#f87171', display: 'block', marginBottom: '10px' }}>
                            {this.state.error && this.state.error.toString()}
                        </code>
                        <pre style={{ fontSize: '12px', color: '#71717a' }}>
                            {this.state.errorInfo && this.state.errorInfo.componentStack}
                        </pre>
                    </div>

                    <button
                        onClick={this.handleReset}
                        style={{
                            padding: '10px 20px',
                            background: '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '16px',
                            cursor: 'pointer',
                            fontWeight: 600
                        }}
                    >
                        Reset App & Clear Data
                    </button>
                    <p style={{ fontSize: '12px', marginTop: '10px', color: '#52525b' }}>
                        Warning: This will clear your local projects.
                    </p>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
