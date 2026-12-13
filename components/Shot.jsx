export default function Shot({accent, label, className = "", src}) {
  return (
    <figure className={`shot ${src ? "has-img" : "ph"} ${className}`} style={{"--acc": accent}} role="img" aria-label={label}>
      {src && <img src={src} alt="" loading="lazy" />}
    </figure>
  );
}
