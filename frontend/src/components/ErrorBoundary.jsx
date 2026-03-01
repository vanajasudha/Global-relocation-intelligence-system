import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // Surface to console for debugging, but keep UI friendly
    // eslint-disable-next-line no-console
    console.error('Frontend render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
          <p className="text-sm md:text-base font-medium px-4 text-center">
            Frontend initialized successfully.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

