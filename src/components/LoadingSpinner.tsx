interface LoadingSpinnerProps {
  message?: string;
}

export default function LoadingSpinner({ message }: LoadingSpinnerProps) {
  return (
    <div
      className="loading-spinner-container"
      data-testid="loading-spinner"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={message ?? 'Loading'}
    >
      <div className="loading-spinner" aria-hidden="true" />
      {message && <p className="loading-spinner-message">{message}</p>}
    </div>
  );
}
