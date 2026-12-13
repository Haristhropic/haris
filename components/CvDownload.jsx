// CV download card: document preview + file facts + download action.
// The PDF lives in public/rahmad-haris-cv.pdf (served at /rahmad-haris-cv.pdf).
export default function CvDownload() {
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
          <p className="cv-sheet-text">Cloud &amp; DevOps Engineer passionate about scalable cloud architectures and infrastructure security. Specialized in containerization, automated deployments, and monitoring for high-availability systems.</p>
          <div className="cv-sheet-h">My skills</div>
          <p className="cv-sheet-text">Cloud architecture · CI/CD pipelines · Containerization · Infrastructure as Code</p>
        </div>
        <div className="cv-info">
          <p className="cv-file">rahmad-haris-cv.pdf</p>
          <dl className="cv-meta">
            <div><dt>Format</dt><dd>PDF · 1 page</dd></div>
            <div><dt>Size</dt><dd>482 KB</dd></div>
            <div><dt>Language</dt><dd>English</dd></div>
            <div><dt>Updated</dt><dd>2026</dd></div>
          </dl>
          <div className="cv-actions">
            <a className="cv-download" href="/rahmad-haris-cv.pdf" download="Rahmad-Haris-CV.pdf">Download CV <span aria-hidden="true">↓</span></a>
            <a className="cv-view" href="/rahmad-haris-cv.pdf" target="_blank" rel="noreferrer">View PDF ↗</a>
          </div>
        </div>
      </div>
    </section>
  );
}
