import { Component, Fragment } from 'react';
import type { ReactNode, ErrorInfo } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  resetCount: number;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, resetCount: 0 };

  static getDerivedStateFromError(): State {
    return { hasError: true, resetCount: 0 };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error', error, info);
    }
  }

  private handleRetry = () => {
    this.setState((state) => ({ hasError: false, resetCount: state.resetCount + 1 }));
  }

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert">
          <p>Something went wrong.</p>
          <button onClick={this.handleRetry}>Retry</button>
        </div>
      );
    }
    return <Fragment key={this.state.resetCount}>{this.props.children}</Fragment>;
  }
}
