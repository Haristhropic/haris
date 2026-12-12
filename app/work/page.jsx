import WorkArchive from "@/components/WorkArchive";

export const metadata = {title: "Work — Website, E-commerce & App Development"};

export default function WorkPage() {
  return (
    <>
      <section className="page-head">
        <h1 className="page-h1">Selected Work</h1>
        <p className="page-lead">Websites, online stores, platforms and mobile apps — designed and built end to end to solve a real problem, where interface, interaction and engineering work as one system.</p>
      </section>
      <WorkArchive />
    </>
  );
}
