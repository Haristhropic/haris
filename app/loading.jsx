export default function Loading() {
  return (
    <div className="loader" role="status">
      <span className="loader-mark" aria-hidden="true">SR</span>
      <span className="loader-track" aria-hidden="true">
        <progress className="loader-progress" aria-label="Loading" />
        <span className="loader-fill" />
      </span>
      <span className="loader-text">Loading</span>
    </div>
  );
}
