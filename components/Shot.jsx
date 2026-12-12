export default function Shot({accent, label, className = ""}) {
  return (
    <figure className={`shot ph ${className}`} style={{"--acc": accent}} role="img" aria-label={label} />
  );
}
