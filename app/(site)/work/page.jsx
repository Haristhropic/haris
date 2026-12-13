import WorkArchive from "@/components/site/WorkArchive";
import {getProjects} from "@/lib/server/content";

export const metadata = {title: "Work — Cloud, DevOps & Web Development"};
export const revalidate = 60;

export default async function WorkPage() {
  const projects = await getProjects();
  return (
    <>
      <section className="page-head work-head">
        <h1 className="page-h1">Selected Work</h1>
        <p className="page-lead">Websites, stores, platforms and apps, designed, built and run end to end. Cloud architecture, CI/CD, containers, security and web programming in one delivery, monitored after launch.</p>
      </section>
      <WorkArchive projects={projects} />
    </>
  );
}
