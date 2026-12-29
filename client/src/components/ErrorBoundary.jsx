import { Component } from 'react';
import { RotateCcw, TriangleAlert } from 'lucide-react';

/** Shows a friendly message with a reload button when a page breaks, instead of a blank screen. */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <span className="animate-pop-in flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700"><TriangleAlert className="h-7 w-7" /></span>
        <h1 className="text-xl font-bold">This page could not be loaded</h1>
        <p className="max-w-sm text-sm text-slate-500">Please check your internet connection and try again.</p>
        <button type="button" className="btn-primary mt-2" onClick={() => window.location.reload()}><RotateCcw className="h-4 w-4" /> Reload page</button>
      </div>
    );
  }
}
