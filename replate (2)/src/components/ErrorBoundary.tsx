import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error) {
          friendly = `${parsed.error} (${parsed.operationType || 'operation'} on ${parsed.path || 'database'})`;
        }
      } catch {
        // plain error message
      }
      return (
        <div className="min-h-screen bg-[#F2F7F1] text-[#112217] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#112217]/12 rounded-2xl p-8 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-[#112217] mb-2">
              Well, that hit a little snag
            </h2>
            <p className="text-sm text-[#112217]/75 mb-6 leading-relaxed">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#1B7A43] text-white text-sm font-semibold hover:bg-[#145E33] transition-colors cursor-pointer"
            >
              Refresh the Kitchen
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
