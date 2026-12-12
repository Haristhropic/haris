"use client";

export default function GlobalError() {
  return (
    <html lang="en">
      <body style={{margin: 0, background: "#f2f2f0", color: "#171717", fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"}}>
        <main style={{minHeight: "70vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", padding: "48px", boxSizing: "border-box"}}>
          <p style={{fontSize: 11, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "#858585", margin: 0}}>Error</p>
          <h1 style={{fontSize: "clamp(40px,6vw,72px)", fontWeight: 500, lineHeight: 1, letterSpacing: "-.03em", margin: "18px 0 22px"}}>Something went wrong</h1>
          <p style={{color: "#555", fontSize: 18, lineHeight: 1.55, maxWidth: "44ch", margin: "0 0 34px"}}>An unexpected error happened. Please reload the page, or head back home.</p>
          <a href="/" style={{display: "inline-flex", alignItems: "center", gap: 10, border: "1px solid #171717", borderRadius: 999, padding: "13px 24px", fontSize: 13, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", color: "#171717", textDecoration: "none"}}>Back to home ↗</a>
        </main>
      </body>
    </html>
  );
}
