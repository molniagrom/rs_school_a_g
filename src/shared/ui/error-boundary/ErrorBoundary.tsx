import { Component, type ErrorInfo, type ReactNode } from 'react';
import styles from './ErrorBoundary.module.css';

interface ErrorBoundaryProps {
  children: ReactNode;
  section: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`Error in ${this.props.section}`, error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <section className={styles.fallback} aria-label={`${this.props.section} recovery`}>
        <div role="alert">
          <h2>{this.props.section} is temporarily unavailable</h2>
          <p>Something went wrong while displaying this section. Please try again.</p>
        </div>
        <button type="button" onClick={() => this.setState({ hasError: false })}>
          Try again
        </button>
      </section>
    );
  }
}
