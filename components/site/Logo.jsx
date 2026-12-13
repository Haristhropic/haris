// Minimal RH lettermark: geometric strokes in currentColor so it follows
// the header's light/dark theme automatically.
export default function Logo({className = ""}) {
  return (
    <svg className={className} viewBox="0 0 52 36" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true" focusable="false">
      <path d="M8 6v24M8 6h10a6 6 0 0 1 0 12H8M13 18l8 12M28 6v24M28 18h16M44 6v24" />
    </svg>
  );
}
