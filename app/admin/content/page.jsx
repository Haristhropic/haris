import {redirect} from "next/navigation";
import {isAdmin} from "@/lib/server/auth";
import {listMedia} from "@/lib/server/db";
import {getSite} from "@/lib/server/content";
import PageHead from "@/components/admin/PageHead";
import ContentEditor from "@/components/admin/ContentEditor";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  if (!(await isAdmin())) redirect("/admin");
  const [site, media] = await Promise.all([getSite(), listMedia()]);
  return (
    <>
      <PageHead eyebrow="Konten" title="Situs" sub="Email, LinkedIn, teks hero dan about, footer, foto portrait, dan file CV.">
        <a className="ad-btn" href="/" target="_blank" rel="noreferrer">Buka situs ↗</a>
      </PageHead>
      <ContentEditor initial={site} media={media} />
    </>
  );
}
