export default function PageHead({eyebrow, title, sub, children}) {
  return (
    <div className="ad-head">
      <div>
        {eyebrow && <p className="ad-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {sub && <p className="ad-sub">{sub}</p>}
      </div>
      {children && <div className="ad-actions">{children}</div>}
    </div>
  );
}
