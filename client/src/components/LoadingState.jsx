export default function LoadingState({ label = "Loading your efforts..." }) {
  return (
    <div className="loading-state" aria-live="polite">
      <span className="loading-spinner" />
      <span>{label}</span>
    </div>
  );
}
