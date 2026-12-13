// CV download card: document preview + file facts + download action.
// The PDF is either an upload stored in Neon (/api/media/site/cv) or the
// static public/rahmad-haris-cv.pdf fallback.
export default function CvDownload({cv}) {
  const file = cv?.filename || "rahmad-haris-cv.pdf";
  const url = cv?.url || "/rahmad-haris-cv.pdf";
  const downloadName = file.replace(/\.pdf$/i, "") || "Rahmad-Haris-CV";
  return (
    <section className="cv-section" aria-labelledby="cv-title">
      <div className="cv-head">
        <p className="meta-s">Curriculum vitae</p>
        <h2 id="cv-title" className="cv-section-title">Download my CV</h2>
        <p className="cv-section-sub">One page — DevOps &amp; cloud engineering: skills, projects, education and contact details.</p>
      </div>
      <div className="cv-card">
        <div className="cv-sheet" aria-hidden="true">
          <div className="cv-sheet-name">Rahmad Haris A. <span>| he/him</span></div>
          <div className="cv-sheet-role">DevOps &amp; Cloud engineer</div>
          <div className="cv-sheet-h">About me</div>
          <p className="cv-sheet-text">{cv?.summary}</p>
          <div className="cv-sheet-h">My skills</div>
          <p className="cv-sheet-text">Cloud architecture · CI/CD pipelines · Containerization · Infrastructure as Code</p>
        </div>
        <div className="cv-info">
          <p className="cv-file">{file}</p>
          <dl className="cv-meta">
            <div><dt>Format</dt><dd>{cv?.format}</dd></div>
            <div><dt>Size</dt><dd>{cv?.size}</dd></div>
            <div><dt>Language</dt><dd>{cv?.language}</dd></div>
            <div><dt>Updated</dt><dd>{cv?.updated}</dd></div>
          </dl>
          <div className="cv-actions">
            <a className="cv-download" href={url} download={`${downloadName}.pdf`}>Download CV <span aria-hidden="true">↓</span></a>
            <a className="cv-view" href={url} target="_blank" rel="noreferrer">View PDF ↗</a>
          </div>
        </div>
      </div>
    </section>
  );
}
