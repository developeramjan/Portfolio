import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'অপ্রত্যাশিত ত্রুটি ঘটেছে।',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-surface-container rounded-2xl p-8 shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 rounded-xl bg-error-container/40 text-error mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl">error</span>
            </div>
            <h1 className="font-headline-md text-headline-md text-on-surface">
              কিছু একটা সমস্যা হয়েছে
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant">
              পেজটি রিলোড করুন অথবা হোম পেজে ফিরে যান।
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-all cursor-pointer"
            >
              রিলোড করুন
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
