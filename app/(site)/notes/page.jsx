import CertificatesArchive from "./CertificatesArchive";
import {getNotes} from "@/lib/server/content";
import {issuerOf, yearOf} from "@/lib/certificates";

export const metadata = {title: "Certificates: Rahmad Haris"};
export const revalidate = 60;

export default async function CertificatesPage() {
  const certs = await getNotes();
  const issuers = new Set(certs.map((n) => issuerOf(n.meta)).filter(Boolean));
  const years = certs.map((n) => yearOf(n.meta)).filter(Boolean);
  const latest = years.length ? Math.max(...years) : null;
  return (
    <>
      <section className="page-head">
        <p className="meta-s">Credentials</p>
        <h1 className="certs-h1">Certified,<br />in writing.</h1>
        <p className="page-lead certs-lead">Verified credentials in cloud architecture, DevOps and security, issued by the platforms these skills are practiced on.</p>
        {certs.length > 0 && (
          <p className="cert-stats">{certs.length} credentials · {issuers.size} issuers{latest ? ` · latest ${latest}` : ""}</p>
        )}
      </section>
      <CertificatesArchive certs={certs} />
    </>
  );
}
