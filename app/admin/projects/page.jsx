import {redirect} from "next/navigation";
import {isAdmin} from "@/lib/server/auth";
import {listProjects, listMedia} from "@/lib/server/db";
import PageHead from "@/components/admin/PageHead";
import ProjectsEditor from "@/components/admin/ProjectsEditor";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  if (!(await isAdmin())) redirect("/admin");
  const [projects, media] = await Promise.all([listProjects(), listMedia()]);
  return (
    <>
      <PageHead eyebrow="Konten" title="Projects" sub="Teks, studi kasus, status dan gambar. Perubahan tayang setelah disimpan." />
      <ProjectsEditor initial={projects} media={media} />
    </>
  );
}
