export interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="error-banner" role="alert">
      <p className="error-banner-text">{message}</p>
      {onRetry && (
        <button type="button" className="error-retry-button" onClick={onRetry}>
          Tentar novamente
        </button>
      )}
    </div>
  );
}
