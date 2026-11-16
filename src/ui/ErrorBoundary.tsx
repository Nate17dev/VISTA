import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './Button';

interface State {
  error: Error | null;
}

/** Keeps one failing page from blanking the whole console. */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: string }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('VISTA page error', error, info.componentStack);
  }

  componentDidUpdate(prev: { resetKey?: string }): void {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }

  render(): ReactNode {
    if (!this.state.error) return this.props.children;
    return (
      <div className="card mx-auto mt-10 max-w-lg p-8 text-center" role="alert">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-bad/30 bg-bad/10 text-bad">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm font-semibold text-ink">This page ran into a problem</p>
        <p className="mt-2 break-words font-mono text-xs text-ink-muted">{this.state.error.message}</p>
        <Button className="mt-5" icon={<RotateCcw className="h-4 w-4" />} onClick={() => this.setState({ error: null })}>
          Try again
        </Button>
      </div>
    );
  }
}
