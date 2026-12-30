import React from 'react';

/**
 * Global & Route-Scoped React Error Boundary
 * Keeps the GOLD CIRCLE CAPITAL shell unbreakable when an individual view throws.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[GOLD CIRCLE CAPITAL] Render error caught by ErrorBoundary:', error, errorInfo);
  }

  componentDidUpdate(prevProps) {
    // Automatically recover when navigating to a new route
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (typeof this.props.onReset === 'function') {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      const { fullScreen = false } = this.props;
      return (
        <div
          className={
            fullScreen
              ? 'min-h-screen w-full bg-[#091124] flex items-center justify-center p-6'
              : 'w-full flex items-center justify-center py-16 px-4'
          }
        >
          <div className="gold-card max-w-lg w-full p-8 text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#EF4444]/15 border border-[#EF4444]/40 flex items-center justify-center shadow-[0_0_24px_rgba(239,68,68,0.22)]">
              <span className="text-2xl" aria-hidden="true">⚠️</span>
            </div>

            <div className="space-y-2">
              <p className="metric-label">Runtime Protection</p>
              <h2 className="text-2xl font-extrabold text-white tracking-tight">
                Something Went Wrong
              </h2>
              <p className="text-sm text-[#94A3B8]">
                This section encountered an unexpected error. Your session and navigation remain safe.
              </p>
            </div>

            {this.state.error?.message && (
              <div className="gcc-well p-3 text-left text-xs font-mono text-[#F87171] break-words">
                {this.state.error.message}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReset}
                className="btn btn-gold flex-1 py-3"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => {
                  window.location.href = '/dashboard';
                }}
                className="btn btn-secondary flex-1 py-3"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
