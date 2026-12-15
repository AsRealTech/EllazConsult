import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/** Catches render crashes and shows a friendly screen instead of a white page. */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-white px-4">
          <div className="w-full max-w-md rounded-2xl border border-ink-100 bg-white p-8 text-center shadow-card">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-100">
              <AlertTriangle className="h-7 w-7 text-gold-700" />
            </span>
            <h1 className="mt-5 font-display text-xl font-bold text-ink-900">Something went wrong</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              The page hit an unexpected error. Refreshing usually fixes it.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary mt-6 w-full"
            >
              <RefreshCw className="h-4 w-4" /> Refresh Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
