// Minimal RH lettermark split into its two glyphs: on brand hover/focus
// each glyph grows its lowercase continuation (R -> Rahmad, H -> Haris).
// Geometric strokes in currentColor so they follow the header theme.
export function LogoR({className = ""}) {
  return (
    <svg className={className} viewBox="0 0 26 36" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true" focusable="false">
      <path d="M8 6v24M8 6h10a6 6 0 0 1 0 12H8M13 18l8 12" />
    </svg>
  );
}

export function LogoH({className = ""}) {
  return (
    <svg className={className} viewBox="0 0 28 36" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true" focusable="false">
      <path d="M6 6v24M6 18h16M22 6v24" />
    </svg>
  );
}
